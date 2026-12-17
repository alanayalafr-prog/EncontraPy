import { cache } from 'react';
import fs from 'node:fs';
import path from 'node:path';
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
  fetchAllActiveBusinesses,
  getSocialOgImageMetadata,
  isDemoBusiness,
} from '@/utils/seoData';
import { CATEGORIES } from '@/data/businesses';

// ISR real de 5 minutos con pre-renderizado de todas las Mini-Webs activas para que
// WhatsApp/Meta reciban HIT instantáneo desde el Edge sin timeout en el primer envío.
export const revalidate = 300;
export const dynamicParams = true;

export async function generateStaticParams() {
  try {
    const businesses = await fetchAllActiveBusinesses('id, name');
    return businesses
      .map((b) => getBusinessSlug(b))
      .filter(Boolean)
      .map((slug) => ({ slug }));
  } catch (err) {
    console.error('Error generating static params for /c/[slug]:', err);
    return [];
  }
}

const findBusinessBySlug = cache(async function findBusinessBySlug(slug) {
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
});

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const rawBusiness = await findBusinessBySlug(slug);

  if (!rawBusiness) {
    return {
      title: { absolute: 'Comercio no encontrado | DirectorioPY' },
      description: 'La página de este comercio no se encuentra disponible en DirectorioPY.',
      robots: { index: false, follow: false },
    };
  }

  let business = applyPlanExpiration(rawBusiness);

  // Si el comercio usa fotos locales en /images/comercios/<carpeta>/ y no tiene galería cargada en BD,
  // detecta automáticamente todas las imágenes de esa carpeta para mostrarlas en la galería.
  if (
    (!Array.isArray(business.gallery) || business.gallery.length === 0) &&
    typeof business.image === 'string' &&
    business.image.startsWith('/images/comercios/')
  ) {
    try {
      const folderRel = path.posix.dirname(business.image);
      const folderAbs = path.join(process.cwd(), 'public', ...folderRel.split('/').filter(Boolean));
      if (fs.existsSync(folderAbs)) {
        const files = fs
          .readdirSync(folderAbs)
          .filter((f) => /\.(jpe?g|png|webp)$/i.test(f))
          .sort()
          .map((f) => `${folderRel}/${f}`);
        if (files.length > 1) {
          const ordered = [business.image, ...files.filter((f) => f !== business.image)];
          business = { ...business, gallery: ordered };
        }
      }
    } catch {
      // Silencioso si no hay acceso al FS
    }
  }
  const displayName = getHumanBusinessName(business.name);
  const city = business.cityName || 'Paraguay';
  const ogImage = getSocialOgImageMetadata(
    getRepresentativeImage(business),
    `${displayName} en ${city}`
  );
  const canonicalUrl = getMiniWebUrl(business);
  const seoTitle = buildBusinessTitle(business);
  const seoDescription = buildBusinessMetaDescription(business);

  return {
    title: { absolute: seoTitle },
    description: seoDescription,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${displayName} — ${city} | DirectorioPY`,
      description: seoDescription,
      url: canonicalUrl,
      siteName: 'DirectorioPY',
      images: [ogImage],
      locale: 'es_PY',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${displayName} — ${city}`,
      description: seoDescription,
      images: [ogImage.url],
    },
  };
}

export default async function MiniWebPage({ params }) {
  const { slug } = await params;

  const rawBusiness = await findBusinessBySlug(slug);
  if (!rawBusiness) {
    notFound();
  }

  // Redirección permanente 308 si el slug no coincide con el slug canónico (ej. /c/467)
  const canonicalSlug = getBusinessSlug(rawBusiness);
  if (canonicalSlug && slug !== canonicalSlug) {
    permanentRedirect(getMiniWebPath(rawBusiness));
  }

  let business = applyPlanExpiration(rawBusiness);

  // Si el comercio usa fotos locales en /images/comercios/<carpeta>/ y no tiene galería cargada en BD,
  // detecta automáticamente todas las imágenes de esa carpeta para mostrarlas en la galería.
  if (
    (!Array.isArray(business.gallery) || business.gallery.length === 0) &&
    typeof business.image === 'string' &&
    business.image.startsWith('/images/comercios/')
  ) {
    try {
      const folderRel = path.posix.dirname(business.image);
      const folderAbs = path.join(process.cwd(), 'public', ...folderRel.split('/').filter(Boolean));
      if (fs.existsSync(folderAbs)) {
        const files = fs
          .readdirSync(folderAbs)
          .filter((f) => /\.(jpe?g|png|webp)$/i.test(f))
          .sort()
          .map((f) => `${folderRel}/${f}`);
        if (files.length > 1) {
          const ordered = [business.image, ...files.filter((f) => f !== business.image)];
          business = { ...business, gallery: ordered };
        }
      }
    } catch {
      // Silencioso si no hay acceso al FS
    }
  }

  // Consultas paralelas: reseñas y validación de hub de ciudad (sin listar competidores en la Mini-Web)
  const categoryFilter = business.category || 'oficios';
  const cityFilter = business.city || null;

  const [reviewsRes, cityCountRes] = await Promise.all([
    supabase
      .from('reviews')
      .select('*')
      .eq('business_id', business.id)
      .order('created_at', { ascending: false }),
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
        categoryLabel={categoryLabel}
        categoryHref={categoryHref}
        cityHref={cityHref}
      />
    </>
  );
}
