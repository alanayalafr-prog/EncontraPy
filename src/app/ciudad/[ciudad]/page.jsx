import React from 'react';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import BusinessCard from '@/components/BusinessCard';
import { CATEGORIES, CITIES } from '@/data/businesses';
import {
  SITE_URL,
  HOME_BUSINESS_SELECT_COLUMNS,
  MIN_BUSINESSES_FOR_HUB_INDEX,
  MIN_BUSINESSES_FOR_CROSS_HUB_INDEX,
  buildBreadcrumbSchema,
  buildHubSchema,
  fetchAllActiveBusinesses,
  getCategoryPath,
  getCityPath,
  getCitySeoConfig,
  getCitySlug,
  getCityUrl,
  getCrossHubPath,
  sortBusinessesRecommended,
} from '@/utils/seoData';
import { getCityIdFromSlug } from '@/utils/slugUtils';

export const revalidate = 300;

const ITEMS_PER_PAGE = 20;

export async function generateMetadata({ params, searchParams }) {
  const { ciudad } = await params;
  const sp = await searchParams;
  const cityId = getCityIdFromSlug(ciudad);
  if (!cityId) {
    return {
      title: { absolute: 'Ciudad no encontrada | DirectorioPY' },
      robots: { index: false, follow: false },
    };
  }

  const allBusinesses = await fetchAllActiveBusinesses('id, city, name');
  const count = allBusinesses.filter((b) => b.city === cityId).length;
  if (count === 0) {
    return {
      title: { absolute: 'Ciudad sin comercios activos | DirectorioPY' },
      robots: { index: false, follow: false },
    };
  }

  const citySeo = getCitySeoConfig(cityId);
  const pageNum = Math.max(1, parseInt(sp?.page || '1', 10) || 1);
  const canonicalUrl =
    pageNum > 1 ? `${getCityUrl(cityId)}?page=${pageNum}` : getCityUrl(cityId);
  const titleText =
    pageNum > 1
      ? `Comercios en ${citySeo.label} (Página ${pageNum}) | DirectorioPY`
      : citySeo.title;

  const meetsIndexGate = count >= MIN_BUSINESSES_FOR_HUB_INDEX;

  return {
    title: { absolute: titleText },
    description: citySeo.description,
    alternates: {
      canonical: canonicalUrl,
    },
    ...(!meetsIndexGate ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      title: titleText,
      description: citySeo.description,
      url: canonicalUrl,
      siteName: 'DirectorioPY',
      images: [{ url: `${SITE_URL}/og-image.jpg`, width: 1200, height: 630, alt: `Comercios en ${citySeo.label}` }],
      locale: 'es_PY',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: titleText,
      description: citySeo.description,
      images: [`${SITE_URL}/og-image.jpg`],
    },
  };
}

export default async function CiudadHubPage({ params, searchParams }) {
  const { ciudad } = await params;
  const sp = await searchParams;
  const cityId = getCityIdFromSlug(ciudad);
  if (!cityId) {
    notFound();
  }

  // Redirección 308 si acceden con alias legacy (ej. /ciudad/cde o /ciudad/san_lorenzo)
  const canonicalSlug = getCitySlug(cityId);
  if (canonicalSlug && ciudad !== canonicalSlug) {
    permanentRedirect(getCityPath(cityId));
  }

  const allBusinesses = await fetchAllActiveBusinesses(HOME_BUSINESS_SELECT_COLUMNS);
  const cityBusinesses = sortBusinessesRecommended(
    allBusinesses.filter((b) => b.city === cityId)
  );

  // Quality Gate 1: 0 comercios -> 404 (sin hubs vacíos)
  if (cityBusinesses.length === 0) {
    notFound();
  }

  const citySeo = getCitySeoConfig(cityId);
  const totalPages = Math.max(1, Math.ceil(cityBusinesses.length / ITEMS_PER_PAGE));
  const currentPage = Math.min(totalPages, Math.max(1, parseInt(sp?.page || '1', 10) || 1));
  const startIdx = (currentPage - 1) * ITEMS_PER_PAGE;
  const pageBusinesses = cityBusinesses.slice(startIdx, startIdx + ITEMS_PER_PAGE);

  // Conteos reales por rubro en esta ciudad y globales por ciudad
  const cityCategoryCounts = {};
  for (const b of cityBusinesses) {
    if (b.category) cityCategoryCounts[b.category] = (cityCategoryCounts[b.category] || 0) + 1;
  }

  const globalCityCounts = {};
  for (const b of allBusinesses) {
    if (b.city) globalCityCounts[b.city] = (globalCityCounts[b.city] || 0) + 1;
  }

  // Ciudades cercanas activas (solo si cumplen umbral >= 3)
  const nearbyCities = (citySeo.nearbyIds || [])
    .filter((id) => id !== cityId && (globalCityCounts[id] || 0) >= MIN_BUSINESSES_FOR_HUB_INDEX)
    .map((id) => ({
      id,
      label: CITIES.find((c) => c.id === id)?.label || id,
      count: globalCityCounts[id],
    }));

  const hubUrl = getCityUrl(cityId);
  const currentPageUrl = currentPage > 1 ? `${hubUrl}?page=${currentPage}` : hubUrl;
  const hubSchema = buildHubSchema({
    url: currentPageUrl,
    name: `Comercios y servicios en ${citySeo.label}, Paraguay`,
    description: citySeo.description,
    businesses: pageBusinesses,
  });
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Inicio', url: SITE_URL },
    { name: citySeo.label, url: hubUrl },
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
              {citySeo.label}
            </li>
          </ol>
        </nav>

        {/* Cabecera Editorial de Ciudad */}
        <section className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-[#0F172A] via-[#131D2F] to-[#0B1120] border border-[#27354D] space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-950/60 border border-amber-500/40 text-amber-300 text-xs font-bold">
            <span>📍 Guía Comercial Local</span>
            <span>·</span>
            <span>
              {cityBusinesses.length} {cityBusinesses.length === 1 ? 'comercio activo' : 'comercios activos'}
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight leading-tight">
            Comercios y servicios en {citySeo.label}, Paraguay
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-4xl">
            {citySeo.intro}
          </p>

          {/* Zonas y barrios clave de la ciudad */}
          {Array.isArray(citySeo.zones) && citySeo.zones.length > 0 && (
            <div className="pt-2 space-y-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-amber-400">
                Zonas, barrios y ejes de cobertura en {citySeo.label}
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {citySeo.zones.map((zone, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 rounded-lg bg-[#0B1120] border border-[#27354D] text-[11px] text-slate-300 font-medium"
                  >
                    {zone}
                  </span>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Rubros disponibles en esta ciudad */}
        <section className="space-y-2.5">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider">
            Rubros disponibles en {citySeo.label}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {CATEGORIES.filter((c) => c.id !== 'todos').map((cat) => {
              const countInCat = cityCategoryCounts[cat.id] || 0;
              const href =
                countInCat >= MIN_BUSINESSES_FOR_CROSS_HUB_INDEX
                  ? getCrossHubPath(cat.id, cityId)
                  : getCategoryPath(cat.id);
              return (
                <Link
                  key={cat.id}
                  href={href}
                  className="p-4 rounded-2xl bg-[#151F32] hover:bg-[#1C2942] border border-[#27354D] hover:border-blue-500/60 transition-colors flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="text-xs font-bold text-white">{cat.label}</div>
                    <div className="text-[11px] text-slate-400">
                      {countInCat} en {citySeo.label}
                    </div>
                  </div>
                  <span className="text-amber-400 text-xs font-extrabold">→</span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Listado SSR de Comercios de la ciudad */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#27354D] pb-3">
            <h2 className="text-base sm:text-lg font-extrabold text-white">
              Comercios activos en {citySeo.label}
            </h2>
            <span className="text-xs text-slate-400">
              Página {currentPage} de {totalPages} · {cityBusinesses.length} fichas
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

          {/* Paginación rastreable */}
          {totalPages > 1 && (
            <nav aria-label="Paginación de comercios" className="flex items-center justify-center gap-2 pt-4">
              {currentPage > 1 && (
                <Link
                  href={
                    currentPage - 1 === 1
                      ? getCityPath(cityId)
                      : `${getCityPath(cityId)}?page=${currentPage - 1}`
                  }
                  className="px-4 py-2 rounded-xl bg-[#151F32] hover:bg-[#1E293B] border border-[#27354D] text-xs font-bold text-white"
                >
                  ← Anterior
                </Link>
              )}
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <Link
                  key={p}
                  href={p === 1 ? getCityPath(cityId) : `${getCityPath(cityId)}?page=${p}`}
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
                  href={`${getCityPath(cityId)}?page=${currentPage + 1}`}
                  className="px-4 py-2 rounded-xl bg-[#151F32] hover:bg-[#1E293B] border border-[#27354D] text-xs font-bold text-white"
                >
                  Siguiente →
                </Link>
              )}
            </nav>
          )}
        </section>

        {/* Ciudades cercanas + CTA B2B */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-5 pt-4">
          {nearbyCities.length > 0 && (
            <div className="lg:col-span-2 p-6 rounded-2xl bg-[#151F32]/70 border border-[#27354D] space-y-3">
              <h2 className="text-base font-extrabold text-white">
                Otras ciudades activas en DirectorioPY
              </h2>
              <p className="text-xs text-slate-300">
                Explorá comercios y profesionales con contacto directo por WhatsApp en ciudades cercanas:
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {nearbyCities.map((nc) => (
                  <Link
                    key={nc.id}
                    href={getCityPath(nc.id)}
                    className="px-3.5 py-2 rounded-xl bg-[#0B1120] hover:bg-[#1C2942] border border-[#27354D] text-xs font-semibold text-slate-200 transition-colors"
                  >
                    📍 {nc.label} <span className="text-slate-400">({nc.count})</span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="p-6 rounded-2xl bg-gradient-to-br from-blue-950/70 via-[#151F32] to-amber-950/30 border border-amber-400/40 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <h2 className="text-base font-black text-white">
                ¿Tenés un comercio en {citySeo.label}?
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                Sumá tu negocio gratis y obtené tu Mini-Web para Instagram y WhatsApp con ubicación GPS y planes SIPAP en Guaraníes.
              </p>
            </div>
            <Link
              href="/publicar-comercio"
              className="w-full py-3 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs text-center uppercase tracking-wide shadow-md transition-colors"
            >
              Publicar en {citySeo.label} gratis →
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}
