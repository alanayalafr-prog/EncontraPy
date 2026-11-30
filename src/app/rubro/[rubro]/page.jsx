import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import BusinessCard from '@/components/BusinessCard';
import { CATEGORIES, CITIES } from '@/data/businesses';
import {
  SITE_URL,
  CATEGORY_SEO_DATA,
  HOME_BUSINESS_SELECT_COLUMNS,
  MIN_BUSINESSES_FOR_HUB_INDEX,
  MIN_BUSINESSES_FOR_CROSS_HUB_INDEX,
  buildBreadcrumbSchema,
  buildHubSchema,
  fetchAllActiveBusinesses,
  getCategoryPath,
  getCategoryUrl,
  getCityPath,
  getCrossHubPath,
  sortBusinessesRecommended,
} from '@/utils/seoData';

export const revalidate = 300;

const ITEMS_PER_PAGE = 20;

export async function generateMetadata({ params, searchParams }) {
  const { rubro } = await params;
  const sp = await searchParams;
  const catSeo = CATEGORY_SEO_DATA[rubro];
  if (!catSeo) {
    return {
      title: { absolute: 'Rubro no encontrado | DirectorioPY' },
      robots: { index: false, follow: false },
    };
  }

  const pageNum = Math.max(1, parseInt(sp?.page || '1', 10) || 1);
  const canonicalUrl =
    pageNum > 1 ? `${getCategoryUrl(catSeo.slug)}?page=${pageNum}` : getCategoryUrl(catSeo.slug);
  const titleText =
    pageNum > 1 ? `${catSeo.label} en Paraguay (Página ${pageNum}) | DirectorioPY` : catSeo.title;

  return {
    title: { absolute: titleText },
    description: catSeo.description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: titleText,
      description: catSeo.description,
      url: canonicalUrl,
      siteName: 'DirectorioPY',
      images: [{ url: `${SITE_URL}/og-image.jpg`, width: 1200, height: 630, alt: catSeo.label }],
      locale: 'es_PY',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: titleText,
      description: catSeo.description,
      images: [`${SITE_URL}/og-image.jpg`],
    },
  };
}

export default async function RubroHubPage({ params, searchParams }) {
  const { rubro } = await params;
  const sp = await searchParams;
  const catSeo = CATEGORY_SEO_DATA[rubro];
  if (!catSeo) {
    notFound();
  }

  const allBusinesses = await fetchAllActiveBusinesses(HOME_BUSINESS_SELECT_COLUMNS);
  const categoryBusinesses = sortBusinessesRecommended(
    allBusinesses.filter((b) => b.category === catSeo.id)
  );

  if (categoryBusinesses.length === 0) {
    notFound();
  }

  const totalPages = Math.max(1, Math.ceil(categoryBusinesses.length / ITEMS_PER_PAGE));
  const currentPage = Math.min(totalPages, Math.max(1, parseInt(sp?.page || '1', 10) || 1));
  const startIdx = (currentPage - 1) * ITEMS_PER_PAGE;
  const pageBusinesses = categoryBusinesses.slice(startIdx, startIdx + ITEMS_PER_PAGE);

  // Ciudades con masa crítica global (para enlazar solo a hubs activos)
  const globalCityCounts = {};
  const categoryCityCounts = {};
  for (const b of allBusinesses) {
    if (b.city) globalCityCounts[b.city] = (globalCityCounts[b.city] || 0) + 1;
  }
  for (const b of categoryBusinesses) {
    if (b.city) categoryCityCounts[b.city] = (categoryCityCounts[b.city] || 0) + 1;
  }

  const activeCitiesInRubro = CITIES.filter(
    (c) =>
      c.id !== 'todas' &&
      (categoryCityCounts[c.id] || 0) > 0 &&
      (globalCityCounts[c.id] || 0) >= MIN_BUSINESSES_FOR_HUB_INDEX
  ).sort((a, b) => (categoryCityCounts[b.id] || 0) - (categoryCityCounts[a.id] || 0));

  const otherCategories = CATEGORIES.filter((c) => c.id !== 'todos' && c.id !== catSeo.id);

  const hubUrl = getCategoryUrl(catSeo.slug);
  const currentPageUrl = currentPage > 1 ? `${hubUrl}?page=${currentPage}` : hubUrl;
  const hubSchema = buildHubSchema({
    url: currentPageUrl,
    name: catSeo.h1,
    description: catSeo.description,
    businesses: pageBusinesses,
  });
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Inicio', url: SITE_URL },
    { name: catSeo.label, url: hubUrl },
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

      <main className="flex-1 container-clean py-8 sm:py-10 space-y-8">
        {/* Breadcrumb */}
        <nav aria-label="Ruta de navegación" className="text-xs text-slate-400">
          <ol className="flex items-center gap-1.5">
            <li>
              <Link href="/" className="hover:text-amber-400 font-semibold">
                Inicio
              </Link>
            </li>
            <li aria-hidden="true">›</li>
            <li aria-current="page" className="text-slate-200 font-semibold">
              {catSeo.label}
            </li>
          </ol>
        </nav>

        {/* Cabecera Editorial */}
        <section className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-[#0F172A] via-[#131D2F] to-[#0B1120] border border-[#27354D] space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-950/80 border border-blue-800/60 text-blue-300 text-xs font-bold">
            <span>Guía Local Paraguay 🇵🇾</span>
            <span>·</span>
            <span className="text-amber-400">
              {categoryBusinesses.length} comercios activos
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight leading-tight">
            {catSeo.h1}
          </h1>

          <div className="space-y-3 text-xs sm:text-sm text-slate-300 leading-relaxed max-w-4xl">
            {catSeo.introParagraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>

          {catSeo.ymylDisclaimer && (
            <div className="p-3.5 rounded-xl bg-amber-950/35 border border-amber-500/40 text-amber-200 text-xs leading-relaxed">
              {catSeo.ymylDisclaimer}
            </div>
          )}

          {/* Especialidades */}
          <div className="pt-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-blue-400 mb-2">
              Especialidades incluidas en {catSeo.label}
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-200">
              {catSeo.subSpecialties.map((spec, idx) => (
                <li
                  key={idx}
                  className="px-3 py-2 rounded-xl bg-[#0B1120]/80 border border-[#27354D]/80"
                >
                  • {spec}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Enlaces a ciudades activas en este rubro */}
        {activeCitiesInRubro.length > 0 && (
          <section className="space-y-2.5">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              Explorá {catSeo.label} por ciudad
            </h2>
            <div className="flex flex-wrap gap-2">
              {activeCitiesInRubro.map((city) => {
                const countInCity = categoryCityCounts[city.id] || 0;
                const href =
                  countInCity >= MIN_BUSINESSES_FOR_CROSS_HUB_INDEX
                    ? getCrossHubPath(catSeo.id, city.id)
                    : getCityPath(city.id);
                return (
                  <Link
                    key={city.id}
                    href={href}
                    className="px-3.5 py-2 rounded-xl bg-[#151F32] hover:bg-[#1C2942] border border-[#27354D] hover:border-amber-400/60 text-xs font-semibold text-slate-200 transition-colors"
                  >
                    📍 {city.label}{' '}
                    <span className="text-slate-400">({countInCity})</span>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* Listado SSR de Comercios */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#27354D] pb-3">
            <h2 className="text-base sm:text-lg font-extrabold text-white">
              Comercios de {catSeo.label} en Paraguay
            </h2>
            <span className="text-xs text-slate-400">
              Página {currentPage} de {totalPages} · {categoryBusinesses.length} fichas
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {pageBusinesses.map((business, idx) => (
              <BusinessCard
                key={business.id}
                business={business}
                preloadImage={currentPage === 1 && idx < 4}
              />
            ))}
          </div>

          {/* Paginación rastreable HTML */}
          {totalPages > 1 && (
            <nav aria-label="Paginación de comercios" className="flex items-center justify-center gap-2 pt-4">
              {currentPage > 1 && (
                <Link
                  href={
                    currentPage - 1 === 1
                      ? getCategoryPath(catSeo.slug)
                      : `${getCategoryPath(catSeo.slug)}?page=${currentPage - 1}`
                  }
                  className="px-4 py-2 rounded-xl bg-[#151F32] hover:bg-[#1E293B] border border-[#27354D] text-xs font-bold text-white"
                >
                  ← Anterior
                </Link>
              )}
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <Link
                  key={p}
                  href={p === 1 ? getCategoryPath(catSeo.slug) : `${getCategoryPath(catSeo.slug)}?page=${p}`}
                  aria-current={p === currentPage ? 'page' : undefined}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border ${
                    p === currentPage
                      ? 'bg-amber-400 text-slate-950 border-amber-400'
                      : 'bg-[#151F32] hover:bg-[#1E293B] border-[#27354D] text-slate-300'
                  }`}
                >
                  {p}
                </Link>
              ))}
              {currentPage < totalPages && (
                <Link
                  href={`${getCategoryPath(catSeo.slug)}?page=${currentPage + 1}`}
                  className="px-4 py-2 rounded-xl bg-[#151F32] hover:bg-[#1E293B] border border-[#27354D] text-xs font-bold text-white"
                >
                  Siguiente →
                </Link>
              )}
            </nav>
          )}
        </section>

        {/* Consejos prácticos + Otros rubros + CTA B2B */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-5 pt-4">
          <div className="lg:col-span-2 p-6 rounded-2xl bg-[#151F32]/70 border border-[#27354D] space-y-3">
            <h2 className="text-base font-extrabold text-white">
              Recomendaciones para consultar por WhatsApp en {catSeo.label}
            </h2>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-300 list-disc pl-5">
              {catSeo.tips.map((tip, idx) => (
                <li key={idx}>{tip}</li>
              ))}
            </ul>
            <div className="pt-3 border-t border-[#27354D] flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-400 font-semibold">Otros rubros:</span>
              {otherCategories.map((c) => (
                <Link
                  key={c.id}
                  href={getCategoryPath(c.id)}
                  className="px-3 py-1 rounded-lg bg-[#0B1120] hover:bg-[#1C2942] border border-[#27354D] text-slate-200 font-semibold"
                >
                  {c.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-gradient-to-br from-blue-950/70 via-[#151F32] to-amber-950/30 border border-amber-400/40 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <h2 className="text-base font-black text-white">
                ¿Ofrecés servicios de {catSeo.label} en Paraguay?
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                Publicá tu negocio gratis en DirectorioPY y creá tu Mini-Web para Instagram y WhatsApp con mapa GPS, horarios y sin pagar comisiones.
              </p>
            </div>
            <Link
              href="/publicar-comercio"
              className="w-full py-3 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs text-center uppercase tracking-wide shadow-md transition-colors"
            >
              Publicar mi comercio gratis →
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}
