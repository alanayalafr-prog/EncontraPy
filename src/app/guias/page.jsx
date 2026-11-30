import React from 'react';
import Link from 'next/link';
import { SITE_URL, buildBreadcrumbSchema } from '@/utils/seoData';

export const metadata = {
  title: { absolute: 'Guías para Negocios y Comercios en Paraguay | DirectorioPY' },
  description:
    'Guías prácticas en español de Paraguay para aparecer en Google Maps, vender más por WhatsApp Business y ordenar tu bio de Instagram con una Mini-Web.',
  alternates: {
    canonical: `${SITE_URL}/guias`,
  },
  openGraph: {
    title: 'Guías para Negocios y Comercios en Paraguay | DirectorioPY',
    description:
      'Recursos prácticos para dueños de comercios y profesionales independientes en Paraguay.',
    url: `${SITE_URL}/guias`,
    siteName: 'DirectorioPY',
    images: [
      {
        url: `${SITE_URL}/og-image.jpg`,
        width: 1200,
        height: 630,
        alt: 'Guías para comercios en Paraguay — DirectorioPY',
      },
    ],
    locale: 'es_PY',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Guías para Negocios y Comercios en Paraguay | DirectorioPY',
    description:
      'Cómo poner tu negocio en Google Maps y cómo vender más por WhatsApp con una Mini-Web en Paraguay.',
    images: [`${SITE_URL}/og-image.jpg`],
  },
};

const GUIDES = [
  {
    href: '/guias/como-poner-tu-negocio-en-google-maps-paraguay',
    badge: 'Google Maps · SEO Local',
    title: 'Cómo poner tu negocio en Google Maps y aparecer en Google en Paraguay',
    excerpt:
      'Paso a paso real para registrar y verificar gratis tu Perfil de Negocio en Google desde Paraguay, evitar errores comunes y conectar tu Mini-Web en el campo de sitio web.',
    readTime: '6 min de lectura',
  },
  {
    href: '/guias/como-vender-mas-por-whatsapp-mini-web-instagram-paraguay',
    badge: 'WhatsApp Business · Instagram',
    title: 'Cómo vender más por WhatsApp en Paraguay usando una Mini-Web en tu bio de Instagram',
    excerpt:
      'Aprendé a armar tu enlace directo wa.me (+595 sin el 0), compará opciones para tu bio de Instagram y configurá respuestas rápidas con tu alias SIPAP para cerrar ventas más rápido.',
    readTime: '6 min de lectura',
  },
];

export default function GuiasIndexPage() {
  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${SITE_URL}/guias#webpage`,
    url: `${SITE_URL}/guias`,
    name: 'Guías para Negocios y Comercios en Paraguay | DirectorioPY',
    description:
      'Guías prácticas para dueños de negocios y profesionales independientes en Paraguay.',
    inLanguage: 'es-PY',
    isPartOf: { '@id': `${SITE_URL}/#website` },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: GUIDES.map((g, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        url: `${SITE_URL}${g.href}`,
        name: g.title,
      })),
    },
  };

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Inicio', url: SITE_URL },
    { name: 'Guías', url: `${SITE_URL}/guias` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <main className="flex-1 bg-[#060B14] text-slate-100">
        <section className="bg-gradient-to-b from-[#0B1120] via-[#0F172A] to-[#060B14] border-b border-[#27354D]/70 py-10 sm:py-14">
          <div className="container-clean max-w-4xl mx-auto space-y-4">
            <nav aria-label="Ruta de navegación" className="text-xs text-slate-400">
              <ol className="flex items-center gap-1.5">
                <li>
                  <Link href="/" className="hover:text-amber-400 font-semibold">
                    Inicio
                  </Link>
                </li>
                <li aria-hidden="true">›</li>
                <li aria-current="page" className="text-slate-300">
                  Guías para Comercios
                </li>
              </ol>
            </nav>

            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Guías prácticas para hacer crecer tu negocio en Paraguay
            </h1>
            <p className="text-slate-300 text-base sm:text-lg max-w-2xl leading-relaxed">
              Tutoriales directos, sin vueltas y pensados para la realidad comercial paraguaya:
              Google Maps, WhatsApp Business, Instagram, Guaraníes y pagos por SIPAP.
            </p>
          </div>
        </section>

        <section className="container-clean max-w-4xl mx-auto py-10 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {GUIDES.map((guide) => (
              <article
                key={guide.href}
                className="bg-[#0B1120] border border-[#27354D] hover:border-amber-500/60 rounded-2xl p-6 flex flex-col justify-between transition-colors"
              >
                <div className="space-y-3">
                  <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-full">
                    {guide.badge}
                  </span>
                  <h2 className="text-xl font-bold text-white leading-snug">
                    <Link href={guide.href} className="hover:text-amber-400 transition-colors">
                      {guide.title}
                    </Link>
                  </h2>
                  <p className="text-sm text-slate-300 leading-relaxed">{guide.excerpt}</p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#1E293B] flex items-center justify-between text-xs">
                  <span className="text-slate-400">{guide.readTime}</span>
                  <Link
                    href={guide.href}
                    className="font-bold text-amber-400 hover:text-amber-300 transition-colors"
                  >
                    Leer guía completa →
                  </Link>
                </div>
              </article>
            ))}
          </div>

          <div className="bg-gradient-to-r from-[#0F172A] to-[#132036] border border-amber-500/30 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="space-y-1.5">
              <h2 className="text-xl font-extrabold text-white">
                ¿Querés poner en práctica estas guías hoy mismo?
              </h2>
              <p className="text-sm text-slate-300">
                Publicá tu comercio gratis (Gs. 0) o activá tu Mini-Web Pro desde Gs. 67.000/mes con
                transferencia SIPAP.
              </p>
            </div>
            <Link
              href="/publicar-comercio"
              className="shrink-0 inline-flex items-center justify-center bg-amber-500 hover:bg-amber-400 text-[#060B14] font-extrabold text-sm px-5 py-3 rounded-xl transition-colors"
            >
              Ver planes y publicar →
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}
