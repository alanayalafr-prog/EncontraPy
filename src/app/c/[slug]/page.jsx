import { supabase } from '@/config/supabase';
import { notFound, permanentRedirect } from 'next/navigation';
import MiniWebClient from '@/components/MiniWebClient';
import {
  extractIdFromSlug,
  getBusinessSlug,
  getCategoryPath,
  getCategoryUrl,
  getCityPath,
  getCityUrl,
  getHumanBusinessName,
  getMiniWebPath,
  getMiniWebUrl,
  SITE_URL,
} from '@/utils/slugUtils';
import { getRepresentativeImage } from '@/utils/businessUtils';
import {
  MIN_BUSINESSES_FOR_HUB_INDEX,
  applyPlanExpiration,
  buildBreadcrumbSchema,
  buildBusinessMetaDescription,
  buildBusinessTitle,
  buildLocalBusinessSchema,
  getAbsoluteImageUrl,
  isDemoBusiness,
  processActiveBusinesses,
  sortBusinessesRecommended,
} from '@/utils/seoData';
import { CATEGORIES } from '@/data/businesses';

// ISR de 5 minutos para mejor TTFB y Core Web Vitals
export const revalidate = 300;

function isSampleMode(searchParams) {
  return (
    searchParams?.muestra === '1' ||
    searchParams?.muestra === 'true' ||
    searchParams?.preview === '1'
  );
}

async function findBusinessBySlug(slug) {
  const extractedId = extractIdFromSlug(slug);

  if (extractedId) {
    const { data, error } = await supabase
      .from('businesses')
      .select('*')
      .eq('id', extractedId)
      .maybeSingle();

    if (!error && data && !isDemoBusiness(data)) {
      return data;
    }
  }

  const searchTerms = decodeURIComponent(slug || '')
    .replace(/-/g, ' ')
    .trim();

  if (searchTerms.length >= 3) {
    const { data: candidates } = await supabase
      .from('businesses')
      .select('*')
      .ilike('name', `%${searchTerms}%`)
      .limit(1);

    if (candidates && candidates.length > 0 && !isDemoBusiness(candidates[0])) {
      return candidates[0];
    }
  }

  return null;
}

export async function generateMetadata({ params, searchParams }) {
  const { slug } = await params;
  const resolvedSearchParams = await searchParams;
  const isSample = isSampleMode(resolvedSearchParams);
  const rawBusiness = await findBusinessBySlug(slug);

  if (!rawBusiness) {
    return {
      title: { absolute: 'Comercio no encontrado | DirectorioPY' },
      description: 'La página de este comercio no se encuentra disponible en DirectorioPY.',
      robots: { index: false, follow: false },
    };
  }

  const business = applyPlanExpiration(rawBusiness);
  const displayName = getHumanBusinessName(business.name);
  const city = business.cityName || 'Paraguay';
  const coverImage = getAbsoluteImageUrl(getRepresentativeImage(business));
  const canonicalUrl = getMiniWebUrl(business);
  const seoTitle = buildBusinessTitle(business);
  const seoDescription = buildBusinessMetaDescription(business);

  return {
    title: { absolute: seoTitle },
    description: seoDescription,
    alternates: {
      canonical: canonicalUrl,
    },
    ...(isSample ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      title: `${displayName} — ${city} | DirectorioPY`,
      description: seoDescription,
      url: canonicalUrl,
      siteName: 'DirectorioPY',
      images: [
        {
          url: coverImage,
          alt: `${displayName} en ${city}`,
        },
      ],
      locale: 'es_PY',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${displayName} — ${city}`,
      description: seoDescription,
      images: [coverImage],
    },
  };
}

export default async function MiniWebPage({ params, searchParams }) {
  const { slug } = await params;
  const resolvedSearchParams = await searchParams;
  const isSample = isSampleMode(resolvedSearchParams);

  const rawBusiness = await findBusinessBySlug(slug);
  if (!rawBusiness) {
    notFound();
  }

  // Redirección permanente 308 si el slug no coincide con el slug canónico (ej. /c/467)
  const canonicalSlug = getBusinessSlug(rawBusiness);
  if (canonicalSlug && slug !== canonicalSlug) {
    permanentRedirect(getMiniWebPath(rawBusiness, { isSample }));
  }

  const business = applyPlanExpiration(rawBusiness);

  // Consultas paralelas: reseñas, comercios relacionados y validación de hub de ciudad
  const categoryFilter = business.category || 'oficios';
  const cityFilter = business.city || null;

  const [reviewsRes, relatedRes, cityCountRes] = await Promise.all([
    supabase
      .from('reviews')
      .select('*')
      .eq('business_id', business.id)
      .order('created_at', { ascending: false }),
    supabase
      .from('businesses')
      .select('id, name, category, niche, city, cityName, zone, image, plan, isVerified, expires_at')
      .eq('category', categoryFilter)
      .neq('id', business.id)
      .limit(16),
    cityFilter
      ? supabase
          .from('businesses')
          .select('id', { count: 'exact', head: true })
          .eq('city', cityFilter)
      : Promise.resolve({ count: 0 }),
  ]);

  const localReviews = Array.isArray(reviewsRes.data) ? reviewsRes.data : [];
  const reviewCount = localReviews.length;
  const ratingValue =
    reviewCount > 0
      ? Number(
          (
            localReviews.reduce((acc, r) => acc + Number(r.rating || 0), 0) /
            reviewCount
          ).toFixed(1)
        )
      : 0;

  // Priorizar comercios del mismo rubro + misma ciudad, luego mismo rubro
  const relatedCandidates = sortBusinessesRecommended(processActiveBusinesses(relatedRes.data || []));
  const sameCityRelated = cityFilter
    ? relatedCandidates.filter((b) => b.city === cityFilter)
    : [];
  const otherCityRelated = cityFilter
    ? relatedCandidates.filter((b) => b.city !== cityFilter)
    : relatedCandidates;
  const relatedBusinesses = [...sameCityRelated, ...otherCityRelated].slice(0, 4);

  const hasCityHub = Boolean(cityFilter && (cityCountRes?.count || 0) >= MIN_BUSINESSES_FOR_HUB_INDEX);
  const categoryObj = CATEGORIES.find((c) => c.id === categoryFilter);
  const categoryLabel = categoryObj?.label || business.categoryLabel || 'Comercios';
  const categoryHref = categoryObj ? getCategoryPath(categoryObj.id) : '/';
  const cityHref = hasCityHub ? getCityPath(cityFilter) : null;

  const displayName = getHumanBusinessName(business.name);
  const canonicalUrl = getMiniWebUrl(business);

  const localBusinessSchema = buildLocalBusinessSchema(business, { ratingValue, reviewCount });
  const breadcrumbItems = [
    { name: 'Inicio', url: SITE_URL },
    ...(categoryObj ? [{ name: categoryLabel, url: getCategoryUrl(categoryObj.id) }] : []),
    ...(hasCityHub && business.cityName
      ? [{ name: business.cityName, url: getCityUrl(cityFilter) }]
      : []),
    { name: displayName, url: canonicalUrl },
  ];
  const breadcrumbSchema = buildBreadcrumbSchema(breadcrumbItems);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <MiniWebClient
        business={business}
        reviews={localReviews}
        relatedBusinesses={relatedBusinesses}
        categoryLabel={categoryLabel}
        categoryHref={categoryHref}
        cityHref={cityHref}
        isSample={isSample}
      />
    </>
  );
}
