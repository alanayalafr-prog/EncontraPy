import React from 'react';
import Link from 'next/link';
import { SITE_URL, buildBreadcrumbSchema } from '@/utils/seoData';

const PAGE_PATH = '/guias/como-poner-tu-negocio-en-google-maps-paraguay';
const PAGE_URL = `${SITE_URL}${PAGE_PATH}`;

export const metadata = {
  title: { absolute: 'Cómo poner tu negocio en Google Maps en Paraguay (Guía)' },
  description:
    'Aprendé paso a paso cómo registrar y verificar tu negocio gratis en Google Maps en Paraguay, y cómo sumar una Mini-Web en DirectorioPY para vender más.',
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    title: 'Cómo poner tu negocio en Google Maps en Paraguay (Guía)',
    description:
      'Paso a paso para crear y verificar tu Perfil de Negocio en Google Maps desde Paraguay sin pagar intermediarios.',
    url: PAGE_URL,
    siteName: 'DirectorioPY',
    images: [
      {
        url: `${SITE_URL}/og-image.jpg`,
        width: 1200,
        height: 630,
        alt: 'Cómo poner tu negocio en Google Maps en Paraguay',
      },
    ],
    locale: 'es_PY',
    type: 'article',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Cómo poner tu negocio en Google Maps en Paraguay (Guía)',
    description:
      'Guía práctica para registrar tu comercio gratis en Google Maps en Paraguay y enlazar tu Mini-Web.',
    images: [`${SITE_URL}/og-image.jpg`],
  },
};

export default function GuiaGoogleMapsParaguayPage() {
  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${PAGE_URL}#article`,
    mainEntityOfPage: { '@type': 'WebPage', '@id': PAGE_URL },
    headline: 'Cómo poner tu negocio en Google Maps y aparecer en Google en Paraguay',
    description:
      'Aprendé paso a paso cómo registrar y verificar tu negocio gratis en Google Maps en Paraguay, y cómo sumar una Mini-Web en DirectorioPY para vender más.',
    image: `${SITE_URL}/og-image.jpg`,
    inLanguage: 'es-PY',
    datePublished: '2026-11-30',
    dateModified: '2026-11-30',
    author: {
      '@type': 'Organization',
      name: 'Equipo Editorial de DirectorioPY',
      url: SITE_URL,
    },
    publisher: {
      '@type': 'Organization',
      name: 'DirectorioPY',
      url: SITE_URL,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/og-image.jpg`,
      },
    },
  };

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Inicio', url: SITE_URL },
    { name: 'Guías', url: `${SITE_URL}/guias` },
    { name: 'Cómo poner tu negocio en Google Maps en Paraguay', url: PAGE_URL },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <main className="flex-1 bg-[#060B14] text-slate-200">
        <header className="bg-gradient-to-b from-[#0B1120] via-[#0F172A] to-[#060B14] border-b border-[#27354D]/70 py-10 sm:py-14">
          <div className="container-clean max-w-3xl mx-auto space-y-4">
            <nav aria-label="Ruta de navegación" className="text-xs text-slate-400">
              <ol className="flex flex-wrap items-center gap-1.5">
                <li>
                  <Link href="/" className="hover:text-amber-400 font-semibold">
                    Inicio
                  </Link>
                </li>
                <li aria-hidden="true">›</li>
                <li>
                  <Link href="/guias" className="hover:text-amber-400 font-semibold">
                    Guías
                  </Link>
                </li>
                <li aria-hidden="true">›</li>
                <li aria-current="page" className="text-slate-300">
                  Google Maps en Paraguay
                </li>
              </ol>
            </nav>

            <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-amber-400 bg-amber-500/10 border border-amber-500/20 px-3 py-1 rounded-full">
              Guía práctica · SEO Local Paraguay
            </span>

            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
              Cómo poner tu negocio en Google Maps y aparecer en Google en Paraguay
            </h1>

            <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
              Si tenés un taller, consultorio, restaurante, agroveterinaria o trabajás por cuenta
              propia en Asunción, Gran Asunción, Ciudad del Este o Encarnación, aparecer en Google
              Maps es uno de los canales gratuitos más efectivos para recibir consultas todos los
              días. Acá tenés el proceso paso a paso adaptado a Paraguay.
            </p>
          </div>
        </header>

        <article className="container-clean max-w-3xl mx-auto py-10 space-y-10 leading-relaxed">
          <section className="space-y-3">
            <h2 className="text-2xl font-extrabold text-white">
              ¿Cuánto cuesta aparecer en Google Maps en Paraguay?
            </h2>
            <p className="text-slate-300">
              Crear y mantener tu ficha en <strong className="text-white">Google Business Profile</strong>{' '}
              (Perfil de Negocio de Google) es <strong className="text-emerald-400">100% gratuito</strong>.
              No necesitás tarjeta internacional ni pagar mensualidades a terceros para que tu local
              figure en el mapa cuando alguien busca tu rubro cerca suyo.
            </p>
            <p className="text-slate-300">
              Lo único que necesitás es una cuenta de Gmail, un número de teléfono o WhatsApp
              paraguayo activo y, si tenés local físico, pruebas claras de que el comercio opera en
              esa dirección (fachada, cartel o factura de servicio).
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-extrabold text-white">
              Paso a paso para registrar y verificar tu negocio
            </h2>

            <div className="space-y-4">
              <div className="bg-[#0B1120] border border-[#27354D] rounded-2xl p-5 space-y-2">
                <h3 className="text-lg font-bold text-amber-400">
                  1. Comprobá primero si tu negocio ya figura en el mapa
                </h3>
                <p className="text-sm sm:text-base text-slate-300">
                  Antes de crear una ficha desde cero, buscá el nombre de tu comercio en Google Maps.
                  Muchos locales en Paraguay ya fueron agregados por clientes anteriores. Si aparece,
                  hacé clic en <em>&ldquo;Reclamar esta empresa&rdquo;</em> para tomar el control sin
                  duplicar la ficha ni perder reseñas existentes.
                </p>
              </div>

              <div className="bg-[#0B1120] border border-[#27354D] rounded-2xl p-5 space-y-2">
                <h3 className="text-lg font-bold text-amber-400">
                  2. Creá tu Perfil de Negocio con el nombre real
                </h3>
                <p className="text-sm sm:text-base text-slate-300">
                  Ingresá a <code className="text-amber-300">business.google.com</code> con tu Gmail
                  y escribí el nombre comercial exacto tal como aparece en tu cartel o redes (evitá
                  rellenar el nombre con listas largas de palabras clave, porque Google puede suspender
                  la ficha). Elegí una categoría principal precisa: por ejemplo,{' '}
                  <em>Electricista</em>, <em>Clínica dental</em>, <em>Servicio de catering</em> o{' '}
                  <em>Veterinaria</em>.
                </p>
              </div>

              <div className="bg-[#0B1120] border border-[#27354D] rounded-2xl p-5 space-y-2">
                <h3 className="text-lg font-bold text-amber-400">
                  3. Configurá tu dirección física o zona de cobertura en Paraguay
                </h3>
                <p className="text-sm sm:text-base text-slate-300">
                  Si atendés clientes en un local, cargá la calle, el número o referencia cercana,
                  el barrio (por ejemplo, Villa Morra, Centro, Área 1 o Zona Universitaria) y ajustá
                  el pin del mapa exactamente sobre tu puerta. Si trabajás{' '}
                  <strong className="text-white">a domicilio</strong> (como plomeros, técnicos de aire
                  acondicionado o parrilleros), marcá que no atendés en oficina y definí tus ciudades
                  de cobertura: Asunción, Luque, San Lorenzo, Lambaré, Fernando de la Mora, etc.
                </p>
              </div>

              <div className="bg-[#0B1120] border border-[#27354D] rounded-2xl p-5 space-y-2">
                <h3 className="text-lg font-bold text-amber-400">
                  4. Completá la verificación (video corto, SMS o llamada)
                </h3>
                <p className="text-sm sm:text-base text-slate-300">
                  En Paraguay la verificación postal por carta suele tardar o no llegar, por lo que
                  Google ofrece hoy principalmente <strong className="text-white">verificación por video</strong>{' '}
                  (un clip continuo desde tu celular mostrando la calle o esquina, el cartel del local
                  y el interior o tus herramientas de trabajo) o código por SMS/llamada a tu línea
                  paraguaya. Grabá con buena luz y sin cortes para que se apruebe rápido.
                </p>
              </div>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-extrabold text-white">
              Cómo optimizar tu ficha para recibir más llamadas y WhatsApp
            </h2>
            <ul className="list-disc pl-5 space-y-2 text-slate-300">
              <li>
                <strong className="text-white">Horarios reales:</strong> aclaré si atendés sábados por
                la mañana, feriados o urgencias 24 horas. Un horario mal cargado hace perder clientes
                en el momento.
              </li>
              <li>
                <strong className="text-white">Fotos propias y nítidas:</strong> subí fotos reales de
                tu fachada, tus trabajos terminados, tus productos o tu equipo. Evitá imágenes genéricas
                de internet.
              </li>
              <li>
                <strong className="text-white">Pedí reseñas genuinas:</strong> cada vez que un cliente
                quede conforme, enviale el link directo de reseñas de tu ficha por WhatsApp y respondé
                siempre con amabilidad.
              </li>
              <li>
                <strong className="text-white">Activá el enlace de WhatsApp:</strong> en la sección de
                contacto podés agregar tu número de WhatsApp en formato internacional paraguayo (
                <code className="text-amber-300">+595</code> sin el <code className="text-amber-300">0</code>{' '}
                inicial).
              </li>
            </ul>
          </section>

          <section className="space-y-3 bg-[#0B1120] border border-amber-500/30 rounded-2xl p-6">
            <h2 className="text-2xl font-extrabold text-white">
              Qué enlace poner en el campo &ldquo;Sitio web&rdquo; si todavía no tenés página propia
            </h2>
            <p className="text-slate-300">
              Google Maps te da un espacio destacado para el botón{' '}
              <strong className="text-white">Sitio web</strong>. Muchos comercios lo dejan vacío o
              pegan un enlace suelto de Instagram que obliga al cliente a iniciar sesión para ver los
              datos.
            </p>
            <p className="text-slate-300">
              Una alternativa práctica y económica en Paraguay es colocar el enlace de tu{' '}
              <strong className="text-amber-400">Mini-Web en DirectorioPY</strong> (por ejemplo,{' '}
              <code className="text-amber-300">directoriopy.com/c/tu-negocio</code>). Así, quien entra
              desde Google Maps ve tus servicios, horarios, galería, ubicación GPS y un botón directo
              a tu WhatsApp más la tarjeta descargable <code className="text-slate-200">.vcf</code>{' '}
              para agendarte en el celular. Podés empezar con el{' '}
              <strong className="text-white">Plan Gratuito (Gs. 0)</strong> o activar tu Mini-Web Pro
              por SIPAP desde <strong className="text-white">Gs. 67.000/mes</strong>.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href="/publicar-comercio"
                className="inline-flex items-center bg-amber-500 hover:bg-amber-400 text-[#060B14] font-extrabold text-sm px-5 py-3 rounded-xl transition-colors"
              >
                Crear mi Mini-Web en DirectorioPY →
              </Link>
              <Link
                href="/guias/como-vender-mas-por-whatsapp-mini-web-instagram-paraguay"
                className="inline-flex items-center bg-[#132036] hover:bg-[#1E293B] text-white border border-[#27354D] font-semibold text-sm px-5 py-3 rounded-xl transition-colors"
              >
                Leer también: Vender más por WhatsApp e Instagram
              </Link>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-extrabold text-white">
              Errores frecuentes que conviene evitar
            </h2>
            <ul className="list-disc pl-5 space-y-2 text-slate-300">
              <li>
                <strong className="text-white">Crear fichas duplicadas:</strong> divide tus reseñas y
                confunde a Google sobre cuál mostrar.
              </li>
              <li>
                <strong className="text-white">Dejar teléfonos fijos que nadie atiende:</strong> en
                Paraguay la mayoría de las consultas llegan por celular y WhatsApp.
              </li>
              <li>
                <strong className="text-white">Usar una dirección falsa o de otro barrio:</strong> si
                Google detecta inconsistencias, puede suspender el perfil y exigir nueva verificación.
              </li>
            </ul>
          </section>

          <footer className="border-t border-[#27354D] pt-6 flex flex-wrap items-center justify-between gap-4 text-sm">
            <div className="space-y-1">
              <p className="text-slate-400 font-semibold">Explorá comercios ya publicados en Paraguay:</p>
              <div className="flex flex-wrap gap-3">
                <Link href="/rubro/oficios" className="text-amber-400 hover:underline">
                  Oficios y Servicios
                </Link>
                <Link href="/rubro/salud" className="text-amber-400 hover:underline">
                  Salud Privada
                </Link>
                <Link href="/rubro/gastronomia" className="text-amber-400 hover:underline">
                  Gastronomía
                </Link>
                <Link href="/rubro/agro" className="text-amber-400 hover:underline">
                  Agro e Insumos
                </Link>
              </div>
            </div>
            <Link href="/guias" className="text-slate-300 hover:text-amber-400 font-semibold">
              ← Volver a todas las guías
            </Link>
          </footer>
        </article>
      </main>
    </>
  );
}
