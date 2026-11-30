import React from 'react';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import BusinessCard from '@/components/BusinessCard';
import { CATEGORIES, CITIES } from '@/data/businesses';
import {
  SITE_URL,
  CATEGORY_SEO_DATA,
  HOME_BUSINESS_SELECT_COLUMNS,
  MIN_BUSINESSES_FOR_CROSS_HUB_INDEX,
  buildBreadcrumbSchema,
  buildHubSchema,
  fetchAllActiveBusinesses,
  getCategoryPath,
  getCategoryUrl,
  getCityPath,
  getCitySlug,
  getCrossHubPath,
  getCrossHubSeoConfig,
  getCrossHubUrl,
  sortBusinessesRecommended,
} from '@/utils/seoData';
import { getCityIdFromSlug } from '@/utils/slugUtils';

export const revalidate = 300;

const ITEMS_PER_PAGE = 20;

export async function generateMetadata({ params, searchParams }) {
  const { rubro, ciudad } = await params;
  const sp = await searchParams;
  const cityId = getCityIdFromSlug(ciudad);
  const crossSeo = cityId && CATEGORY_SEO_DATA[rubro] ? getCrossHubSeoConfig(rubro, cityId) : null;

  if (!crossSeo) {
    return {
      title: { absolute: 'Página no encontrada | DirectorioPY' },
      robots: { index: false, follow: false },
    };
  }

  const allBusinesses = await fetchAllActiveBusinesses('id, category, city, name');
  const count = allBusinesses.filter((b) => b.category === rubro && b.city === cityId).length;
  if (count === 0) {
    return {
      title: { absolute: 'Sin comercios activos | DirectorioPY' },
      robots: { index: false, follow: false },
    };
  }

  const pageNum = Math.max(1, parseInt(sp?.page || '1', 10) || 1);
  const canonicalUrl =
    pageNum > 1
      ? `${getCrossHubUrl(rubro, cityId)}?page=${pageNum}`
      : getCrossHubUrl(rubro, cityId);
  const titleText =
    pageNum > 1
      ? `${crossSeo.shortCat} en ${crossSeo.citySeo.label} (Pág. ${pageNum}) | DirectorioPY`
      : crossSeo.title;

  const meetsIndexGate = count >= MIN_BUSINESSES_FOR_CROSS_HUB_INDEX;

  return {
    title: { absolute: titleText },
    description: crossSeo.description,
    alternates: {
      canonical: canonicalUrl,
    },
    ...(!meetsIndexGate ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      title: titleText,
      description: crossSeo.description,
      url: canonicalUrl,
      siteName: 'DirectorioPY',
      images: [
        {
          url: `${SITE_URL}/og-image.jpg`,
          width: 1200,
          height: 630,
          alt: crossSeo.h1,
        },
      ],
      locale: 'es_PY',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: titleText,
      description: crossSeo.description,
      images: [`${SITE_URL}/og-image.jpg`],
    },
  };
}

export default async function RubroCiudadCrossHubPage({ params, searchParams }) {
  const { rubro, ciudad } = await params;
  const sp = await searchParams;
  const cityId = getCityIdFromSlug(ciudad);

  if (!cityId || !CATEGORY_SEO_DATA[rubro]) {
    notFound();
  }

  const canonicalCitySlug = getCitySlug(cityId);
  if (canonicalCitySlug && ciudad !== canonicalCitySlug) {
    permanentRedirect(getCrossHubPath(rubro, cityId));
  }

  const crossSeo = getCrossHubSeoConfig(rubro, cityId);
  const allBusinesses = await fetchAllActiveBusinesses(HOME_BUSINESS_SELECT_COLUMNS);
  const matchingBusinesses = sortBusinessesRecommended(
    allBusinesses.filter((b) => b.category === rubro && b.city === cityId)
  );

  if (matchingBusinesses.length === 0) {
    notFound();
  }

  const totalPages = Math.max(1, Math.ceil(matchingBusinesses.length / ITEMS_PER_PAGE));
  const currentPage = Math.min(totalPages, Math.max(1, parseInt(sp?.page || '1', 10) || 1));
  const startIdx = (currentPage - 1) * ITEMS_PER_PAGE;
  const pageBusinesses = matchingBusinesses.slice(startIdx, startIdx + ITEMS_PER_PAGE);

  // Calcular otros cruces calificados (>= 5 comercios) para enlazado interno limpio
  const crossCounts = {};
  for (const b of allBusinesses) {
    if (b.category && b.city) {
      const k = `${b.category}:${b.city}`;
      crossCounts[k] = (crossCounts[k] || 0) + 1;
    }
  }

  const siblingCitiesInRubro = CITIES.filter(
    (c) =>
      c.id !== 'todas' &&
      c.id !== cityId &&
      (crossCounts[`${rubro}:${c.id}`] || 0) >= MIN_BUSINESSES_FOR_CROSS_HUB_INDEX
  );

  const siblingRubrosInCity = CATEGORIES.filter(
    (cat) =>
      cat.id !== 'todos' &&
      cat.id !== rubro &&
      (crossCounts[`${cat.id}:${cityId}`] || 0) >= MIN_BUSINESSES_FOR_CROSS_HUB_INDEX
  );

  const canonicalUrl =
    currentPage > 1
      ? `${getCrossHubUrl(rubro, cityId)}?page=${currentPage}`
      : getCrossHubUrl(rubro, cityId);

  const hubSchema = buildHubSchema({
    url: canonicalUrl,
    name: crossSeo.h1,
    description: crossSeo.description,
    businesses: matchingBusinesses,
  });

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Inicio', url: SITE_URL },
    { name: crossSeo.shortCat, url: getCategoryUrl(rubro) },
    { name: crossSeo.citySeo.label, url: getCrossHubUrl(rubro, cityId) },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(hubSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <main className="flex-1 bg-[#060B14] text-slate-100">
        <section className="bg-gradient-to-b from-[#0B1120] via-[#0F172A] to-[#060B14] border-b border-[#27354D]/70 py-8 sm:py-12">
          <div className="container-clean max-w-6xl mx-auto space-y-4">
            <nav aria-label="Ruta de navegación" className="text-xs text-slate-400">
              <ol className="flex flex-wrap items-center gap-1.5">
                <li>
                  <Link href="/" className="hover:text-amber-400 font-semibold">
                    Inicio
                  </Link>
                </li>
                <li aria-hidden="true">›</li>
                <li>
                  <Link href={getCategoryPath(rubro)} className="hover:text-amber-400 font-semibold">
                    {crossSeo.shortCat}
                  </Link>
                </li>
                <li aria-hidden="true">›</li>
                <li aria-current="page" className="text-slate-300">
                  {crossSeo.citySeo.label}
                </li>
              </ol>
            </nav>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-full">
                {matchingBusinesses.length}{' '}
                {matchingBusinesses.length === 1 ? 'comercio activo' : 'comercios activos'}
              </span>
              <Link
                href={getCityPath(cityId)}
                className="text-[11px] font-semibold text-slate-300 hover:text-amber-400 bg-[#0B1120] border border-[#27354D] px-2.5 py-1 rounded-full transition-colors"
              >
                Ver todos los rubros en {crossSeo.citySeo.label} →
              </Link>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              {crossSeo.h1}
            </h1>

            <p className="text-slate-300 text-sm sm:text-base max-w-3xl leading-relaxed">
              {crossSeo.intro}
            </p>
          </div>
        </section>

        <section className="container-clean max-w-6xl mx-auto py-8 space-y-8">
          {rubro === 'salud' && (
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 text-xs sm:text-sm text-amber-200 leading-relaxed">
              <strong className="text-amber-300">Aviso informativo:</strong> DirectorioPY es un
              directorio de contacto comercial en Paraguay y no brinda asesoramiento ni diagnóstico
              médico. Ante urgencias o emergencias graves, acudí directamente al servicio de
              urgencias más cercano o llamá al 141 (SEME).
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
            {pageBusinesses.map((business, idx) => (
              <BusinessCard
                key={business.id}
                business={business}
                preloadImage={currentPage === 1 && idx < 4}
              />
            ))}
          </div>

          {totalPages > 1 && (
            <nav
              aria-label="Paginación de comercios"
              className="flex items-center justify-center gap-2 pt-2"
            >
              {currentPage > 1 && (
                <Link
                  href={
                    currentPage === 2
                      ? getCrossHubPath(rubro, cityId)
                      : `${getCrossHubPath(rubro, cityId)}?page=${currentPage - 1}`
                  }
                  className="px-4 py-2 rounded-lg bg-[#0B1120] border border-[#27354D] text-sm font-semibold text-slate-200 hover:border-amber-500/60"
                >
                  ← Anterior
                </Link>
              )}
              <span className="text-xs sm:text-sm text-slate-400 px-3">
                Página {currentPage} de {totalPages}
              </span>
              {currentPage < totalPages && (
                <Link
                  href={`${getCrossHubPath(rubro, cityId)}?page=${currentPage + 1}`}
                  className="px-4 py-2 rounded-lg bg-[#0B1120] border border-[#27354D] text-sm font-semibold text-slate-200 hover:border-amber-500/60"
                >
                  Siguiente →
                </Link>
              )}
            </nav>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4">
            <div className="bg-[#0B1120] border border-[#27354D] rounded-2xl p-6 space-y-2.5">
              <h2 className="text-lg font-extrabold text-white">
                Consejo al contactar en {crossSeo.citySeo.label}
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">{crossSeo.localTip}</p>
            </div>

            <div className="bg-[#0B1120] border border-[#27354D] rounded-2xl p-6 space-y-3">
              <h2 className="text-lg font-extrabold text-white">
                ¿Tenés un comercio de {crossSeo.shortCat} en {crossSeo.citySeo.label}?
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Sumá tu negocio gratis (Gs. 0) o activá tu Mini-Web Pro desde Gs. 67.000/mes con
                transferencia SIPAP y aparecete en esta página sin comisiones.
              </p>
              <Link
                href="/publicar-comercio"
                className="inline-flex items-center bg-amber-500 hover:bg-amber-400 text-[#060B14] font-extrabold text-xs sm:text-sm px-4 py-2.5 rounded-xl transition-colors"
              >
                Publicar mi comercio →
              </Link>
            </div>
          </div>

          {(siblingCitiesInRubro.length > 0 || siblingRubrosInCity.length > 0) && (
            <div className="bg-[#0B1120] border border-[#27354D] rounded-2xl p-6 space-y-5">
              {siblingCitiesInRubro.length > 0 && (
                <div className="space-y-2.5">
                  <h2 className="text-base font-bold text-white">
                    {crossSeo.shortCat} en otras ciudades de Paraguay
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {siblingCitiesInRubro.map((c) => (
                      <Link
                        key={c.id}
                        href={getCrossHubPath(rubro, c.id)}
                        className="text-xs sm:text-sm bg-[#0F172A] hover:bg-[#1E293B] border border-[#27354D] hover:border-amber-500/50 text-slate-200 px-3 py-1.5 rounded-lg transition-colors"
                      >
                        {crossSeo.shortCat} en {c.label} ({crossCounts[`${rubro}:${c.id}`]})
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {siblingRubrosInCity.length > 0 && (
                <div className="space-y-2.5">
                  <h2 className="text-base font-bold text-white">
                    Otros rubros activos en {crossSeo.citySeo.label}
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {siblingRubrosInCity.map((cat) => (
                      <Link
                        key={cat.id}
                        href={getCrossHubPath(cat.id, cityId)}
                        className="text-xs sm:text-sm bg-[#0F172A] hover:bg-[#1E293B] border border-[#27354D] hover:border-amber-500/50 text-slate-200 px-3 py-1.5 rounded-lg transition-colors"
                      >
                        {cat.label} en {crossSeo.citySeo.label} ({crossCounts[`${cat.id}:${cityId}`]})
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </main>
    </>
  );
}
