import React from 'react';
import Link from 'next/link';
import {
  SparklesIcon,
  ShieldCheckIcon,
  WhatsAppIcon,
  MapPinIcon,
  CheckCircleIcon,
  ParaguayFlagIcon,
} from '@/components/Icons';
import {
  PublishHeroButtons,
  PublicarComercioPricing,
} from '@/components/PublicarComercioActions';
import { CATEGORIES, CITIES } from '@/data/businesses';
import {
  SITE_URL,
  MIN_BUSINESSES_FOR_HUB_INDEX,
  buildBreadcrumbSchema,
  fetchAllActiveBusinesses,
  getCategoryPath,
  getCityPath,
  sortBusinessesRecommended,
} from '@/utils/seoData';
import { getHumanBusinessName, getMiniWebPath } from '@/utils/slugUtils';
import { getDistinctZone } from '@/utils/businessUtils';

export const revalidate = 600;

export const metadata = {
  title: { absolute: 'Publicá tu Comercio y Mini-Web en Paraguay | DirectorioPY' },
  description:
    'Creá tu Mini-Web para Instagram y WhatsApp desde Gs. 0. Aparecé en DirectorioPY con GPS, horarios y plan SIPAP desde Gs. 67.000/mes. Publicá hoy.',
  alternates: {
    canonical: `${SITE_URL}/publicar-comercio`,
  },
  openGraph: {
    title: 'Publicá tu Comercio y Mini-Web en Paraguay | DirectorioPY',
    description:
      'Tu Mini-Web móvil lista para Instagram y WhatsApp con mapa GPS, horarios y pago simple por SIPAP en Guaraníes.',
    url: `${SITE_URL}/publicar-comercio`,
    siteName: 'DirectorioPY',
    images: [
      {
        url: `${SITE_URL}/og-image.jpg`,
        width: 1200,
        height: 630,
        alt: 'Publicá tu Comercio en DirectorioPY Paraguay',
      },
    ],
    locale: 'es_PY',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Publicá tu Comercio y Mini-Web en Paraguay | DirectorioPY',
    description:
      'Creá tu Mini-Web desde Gs. 0 o activá Pro Trimestral (Gs. 160.000) por SIPAP. Sin comisiones.',
    images: [`${SITE_URL}/og-image.jpg`],
  },
};

export default async function PublicarComercioPage() {
  const allBusinesses = await fetchAllActiveBusinesses(
    'id, name, category, niche, city, cityName, zone, plan, isVerified, expires_at'
  );
  const sorted = sortBusinessesRecommended(allBusinesses);
  const sampleMiniWebs = sorted.slice(0, 3);

  const cityCounts = {};
  for (const b of allBusinesses) {
    if (b.city) cityCounts[b.city] = (cityCounts[b.city] || 0) + 1;
  }
  const activeCities = CITIES.filter(
    (c) => c.id !== 'todas' && (cityCounts[c.id] || 0) >= MIN_BUSINESSES_FOR_HUB_INDEX
  );

  const webPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${SITE_URL}/publicar-comercio#webpage`,
    url: `${SITE_URL}/publicar-comercio`,
    name: 'Publicá tu Comercio y Mini-Web en Paraguay | DirectorioPY',
    description:
      'Creá tu Mini-Web para Instagram y WhatsApp desde Gs. 0. Aparecé en DirectorioPY con GPS, horarios y plan SIPAP desde Gs. 67.000/mes.',
    inLanguage: 'es-PY',
    isPartOf: { '@id': `${SITE_URL}/#website` },
  };

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Inicio', url: SITE_URL },
    { name: 'Publicar Comercio', url: `${SITE_URL}/publicar-comercio` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <main className="flex-1 bg-[#060B14] text-slate-100">
        {/* Hero B2B */}
        <section className="bg-gradient-to-b from-[#0B1120] via-[#0F172A] to-[#060B14] border-b border-[#27354D]/70 py-10 sm:py-14">
          <div className="container-clean max-w-4xl mx-auto text-center space-y-5">
            <nav aria-label="Ruta de navegación" className="text-xs text-slate-400 flex justify-center">
              <ol className="flex items-center gap-1.5">
                <li>
                  <Link href="/" className="hover:text-amber-400 font-semibold">
                    Inicio
                  </Link>
                </li>
                <li aria-hidden="true">›</li>
                <li aria-current="page" className="text-slate-300">
                  Publicar Comercio
                </li>
              </ol>
            </nav>

            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-blue-950/80 border border-blue-800/60 text-blue-300 text-xs font-bold">
              <SparklesIcon className="w-3.5 h-3.5 text-amber-400" />
              <span>Para Comercios, PyMEs y Profesionales de Paraguay</span>
              <ParaguayFlagIcon className="w-4 h-3 rounded-[2px] shrink-0" />
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight">
              Publicá tu comercio y creá tu{' '}
              <span className="text-amber-400">Mini-Web para Instagram y WhatsApp</span> en Paraguay
            </h1>

            <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
              Un solo enlace limpio (sin mostrar competidores) con tu Catálogo o Menú de pedidos directo a WhatsApp, código QR imprimible para tu local, mapa GPS y horarios — con pago simple en Guaraníes vía SIPAP y 0% de comisiones por venta.
            </p>

            <PublishHeroButtons />
          </div>
        </section>

        {/* Propuesta de valor (3 pilares) */}
        <section className="container-clean py-10 sm:py-12 space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              ¿Por qué una Mini-Web en DirectorioPY convierte más que un enlace suelto?
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Diseñada para cómo compran y consultan los clientes en Paraguay desde el celular.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="p-6 rounded-2xl bg-[#151F32] border border-[#27354D] space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
                <WhatsAppIcon className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">
                Catálogo / Menú con pedidos a WhatsApp + Código QR
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Tus clientes arman su pedido con precios en Guaraníes y te llega listo a WhatsApp sin pagar comisiones de apps de delivery, además de incluir afiche QR descargable para mostrador y mesas, GPS, horarios y botón &ldquo;Agendar contacto&rdquo; (.vcf).
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#151F32] border border-[#27354D] space-y-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500/15 border border-blue-500/30 text-blue-400 flex items-center justify-center">
                <MapPinIcon className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">
                Doble alcance: redes sociales + buscador local
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Además de compartir tu link en tu bio de Instagram, estados de WhatsApp y Perfil de Google Maps, tu negocio aparece en las guías por rubro y ciudad de DirectorioPY.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#151F32] border border-[#27354D] space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center">
                <ShieldCheckIcon className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">
                Sin comisiones ni el alto costo de un desarrollo web a medida
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Empezá gratis (Gs. 0) o activá tu Mini-Web completa desde Gs. 67.000/mes o Gs. 160.000 por 3 meses vía transferencia SIPAP, con activación el mismo día y soporte humano por WhatsApp.
              </p>
            </div>
          </div>
        </section>

        {/* Ejemplos reales de Mini-Webs activas */}
        {sampleMiniWebs.length > 0 && (
          <section className="container-clean py-6">
            <div className="p-6 sm:p-8 rounded-3xl bg-[#0F172A] border border-[#27354D] space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div className="space-y-1">
                  <h2 className="text-xl sm:text-2xl font-black text-white">
                    Ejemplo real: así se ve una Mini-Web en DirectorioPY
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-300">
                    Abrí cualquiera de estas fichas reales activas en el directorio para probar la experiencia móvil:
                  </p>
                </div>
                <Link
                  href="/"
                  className="text-xs font-bold text-amber-400 hover:underline shrink-0"
                >
                  Explorar todo el directorio →
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {sampleMiniWebs.map((biz) => {
                  const name = getHumanBusinessName(biz.name);
                  const distinctZone = getDistinctZone(biz);
                  return (
                    <Link
                      key={biz.id}
                      href={getMiniWebPath(biz)}
                      className="p-4 rounded-2xl bg-[#151F32] hover:bg-[#1C2942] border border-[#27354D] hover:border-amber-400/50 transition-all space-y-2 block"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800/70 truncate">
                          {biz.niche || biz.categoryLabel || 'Comercio'}
                        </span>
                        {biz.isVerified && (
                          <ShieldCheckIcon className="w-4 h-4 text-emerald-400 shrink-0" />
                        )}
                      </div>
                      <h3 className="text-sm font-bold text-white line-clamp-1">{name}</h3>
                      <p className="text-xs text-slate-400 truncate">
                        📍 {biz.cityName || 'Paraguay'}
                        {distinctZone ? ` • ${distinctZone}` : ''}
                      </p>
                      <span className="inline-block text-[11px] font-bold text-amber-400 pt-1">
                        Ver Mini-Web en vivo →
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* Cobertura de Rubros y Ciudades */}
        <section className="container-clean py-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="p-6 rounded-2xl bg-[#151F32]/70 border border-[#27354D] space-y-3">
              <h2 className="text-lg font-extrabold text-white">
                Rubros disponibles en Paraguay
              </h2>
              <p className="text-xs sm:text-sm text-slate-300">
                Conectamos clientes con profesionales y negocios locales en los principales sectores del país:
              </p>
              <ul className="space-y-2 pt-1">
                {CATEGORIES.filter((c) => c.id !== 'todos').map((cat) => (
                  <li key={cat.id} className="flex items-start gap-2 text-xs sm:text-sm">
                    <CheckCircleIcon className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <Link
                        href={getCategoryPath(cat.id)}
                        className="font-bold text-white hover:text-amber-400 transition-colors"
                      >
                        {cat.label}
                      </Link>
                      {cat.description && (
                        <p className="text-xs text-slate-400">{cat.description}</p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-6 rounded-2xl bg-[#151F32]/70 border border-[#27354D] space-y-3">
              <h2 className="text-lg font-extrabold text-white">
                Ciudades cubiertas en todo el país
              </h2>
              <p className="text-xs sm:text-sm text-slate-300">
                Podés publicar tu comercio desde cualquier ciudad de Paraguay. Hoy ya contamos con guías activas en:
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {activeCities.map((city) => (
                  <Link
                    key={city.id}
                    href={getCityPath(city.id)}
                    className="px-3 py-1.5 rounded-xl bg-[#0B1120] hover:bg-[#1C2942] border border-[#27354D] hover:border-amber-400/60 text-xs font-semibold text-slate-200 transition-colors"
                  >
                    📍 {city.label}
                  </Link>
                ))}
              </div>
              <p className="text-xs text-slate-400 pt-2">
                ¿Tu negocio está en otra ciudad (Capiatá, Limpio, Ñemby, Mariano Roque Alonso, Villa Elisa, Coronel Oviedo, Pedro Juan Caballero, Villarrica u otra)? También podés registrarlo sin costo.
              </p>
            </div>
          </div>
        </section>

        {/* Planes SIPAP, 4 pasos, Datos Bancarios y FAQ visible (sin FAQPage JSON-LD) */}
        <PublicarComercioPricing />
      </main>
    </>
  );
}
