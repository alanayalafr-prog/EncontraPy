import React from 'react';
import Link from 'next/link';
import { SITE_URL, buildBreadcrumbSchema } from '@/utils/seoData';

const PAGE_PATH = '/guias/como-vender-mas-por-whatsapp-mini-web-instagram-paraguay';
const PAGE_URL = `${SITE_URL}${PAGE_PATH}`;

export const metadata = {
  title: { absolute: 'Vender más por WhatsApp con Mini-Web en Instagram Paraguay' },
  description:
    'Guía práctica para negocios en Paraguay: creá tu link de WhatsApp (+595), ordená tu bio de Instagram con una Mini-Web y cerrá ventas con SIPAP rápido.',
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    title: 'Vender más por WhatsApp con Mini-Web en Instagram Paraguay',
    description:
      'Cómo armar tu link wa.me (+595), ordenar tu bio de Instagram con una Mini-Web y cerrar más ventas por WhatsApp Business y SIPAP.',
    url: PAGE_URL,
    siteName: 'DirectorioPY',
    images: [
      {
        url: `${SITE_URL}/og-image.jpg`,
        width: 1200,
        height: 630,
        alt: 'Vender más por WhatsApp con Mini-Web en Instagram Paraguay',
      },
    ],
    locale: 'es_PY',
    type: 'article',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Vender más por WhatsApp con Mini-Web en Instagram Paraguay',
    description:
      'Creá tu link wa.me (+595), compará alternativas a Linktree en Paraguay y vendé más por WhatsApp Business.',
    images: [`${SITE_URL}/og-image.jpg`],
  },
};

export default function GuiaWhatsAppMiniWebParaguayPage() {
  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${PAGE_URL}#article`,
    mainEntityOfPage: { '@type': 'WebPage', '@id': PAGE_URL },
    headline:
      'Cómo vender más por WhatsApp en Paraguay usando una Mini-Web en tu bio de Instagram',
    description:
      'Guía práctica para negocios en Paraguay: creá tu link de WhatsApp (+595), ordená tu bio de Instagram con una Mini-Web y cerrá ventas con SIPAP rápido.',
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
    { name: 'Vender más por WhatsApp con Mini-Web en Instagram', url: PAGE_URL },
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
                  WhatsApp y Mini-Web en Instagram
                </li>
              </ol>
            </nav>

            <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full">
              Guía práctica · WhatsApp Business y SIPAP
            </span>

            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
              Cómo vender más por WhatsApp en Paraguay usando una Mini-Web en tu bio de Instagram
            </h1>

            <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
              En Paraguay casi todas las consultas comerciales nacen en Instagram, Facebook o Google
              y se cierran por WhatsApp. Sin embargo, mandar a todos los interesados a un enlace
              suelto sin contexto suele llenar tu chat de preguntas repetidas. Acá ves cómo ordenar
              tu bio y responder más rápido.
            </p>
          </div>
        </header>

        <article className="container-clean max-w-3xl mx-auto py-10 space-y-10 leading-relaxed">
          <section className="space-y-3">
            <h2 className="text-2xl font-extrabold text-white">
              Por qué un enlace suelto en Instagram pierde consultas
            </h2>
            <p className="text-slate-300">
              Cuando una persona entra a tu perfil de Instagram, en pocos segundos quiere saber
              cuatro cosas básicas: <strong className="text-white">qué ofrecés, en qué barrio o ciudad estás, si atendés hoy y cómo escribirte</strong>.
            </p>
            <p className="text-slate-300">
              Si tu bio tiene solamente un número escrito como texto (que hay que copiar y agendar a
              mano) o un link suelto de WhatsApp sin horarios ni ubicación GPS, muchos potenciales
              clientes se van sin escribir o te mandan el clásico <em>&ldquo;Info / Ubicación&rdquo;</em>{' '}
              que te hace perder tiempo respondiendo siempre lo mismo.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-extrabold text-white">
              Cómo armar tu link directo de WhatsApp en Paraguay (+595)
            </h2>
            <p className="text-slate-300">
              El error más común al crear un enlace <code className="text-amber-300">wa.me</code> en
              Paraguay es dejar el <strong className="text-white">0</strong> inicial del prefijo
              celular (por ejemplo, <code className="text-slate-400">0981</code>). Para que funcione
              en cualquier celular, quitá el <code className="text-amber-300">0</code> y agregá{' '}
              <code className="text-emerald-400">595</code> adelante:
            </p>
            <div className="bg-[#0B1120] border border-[#27354D] rounded-2xl p-5 space-y-2 text-sm">
              <p className="text-slate-400">Ejemplo con número ficticio (0981 000 000):</p>
              <p className="font-mono text-emerald-400 break-all">
                https://wa.me/595981000000?text=Hola%2C%20vi%20tu%20negocio%20en%20Instagram%20y%20quiero%20consultar
              </p>
              <p className="text-xs text-slate-400">
                Reemplazá <code className="text-slate-200">595981000000</code> por tu número real
                (sin espacios, guiones ni signo <code className="text-slate-200">+</code>).
              </p>
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-extrabold text-white">
              Comparativa: Link suelto vs. Linktree vs. Mini-Web de DirectorioPY
            </h2>
            <div className="overflow-x-auto rounded-2xl border border-[#27354D]">
              <table className="w-full text-left text-sm border-collapse">
                <thead className="bg-[#0F172A] text-slate-200">
                  <tr>
                    <th className="p-3.5 font-bold border-b border-[#27354D]">Característica</th>
                    <th className="p-3.5 font-bold border-b border-[#27354D]">Link suelto wa.me</th>
                    <th className="p-3.5 font-bold border-b border-[#27354D]">Linktree gratuito</th>
                    <th className="p-3.5 font-bold border-b border-[#27354D] text-amber-400">
                      Mini-Web DirectorioPY
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1E293B] bg-[#0B1120] text-slate-300">
                  <tr>
                    <td className="p-3.5 font-semibold text-white">WhatsApp en 1 toque</td>
                    <td className="p-3.5">Sí</td>
                    <td className="p-3.5">Sí (como botón)</td>
                    <td className="p-3.5 text-emerald-400 font-semibold">Sí + mensaje listo</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-semibold text-white">Mapa GPS y horarios</td>
                    <td className="p-3.5">No</td>
                    <td className="p-3.5">Solo enlace externo</td>
                    <td className="p-3.5 text-emerald-400 font-semibold">Integrado en la ficha</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-semibold text-white">Botón &ldquo;Agendar contacto&rdquo; (.vcf)</td>
                    <td className="p-3.5">No</td>
                    <td className="p-3.5">No incluido gratis</td>
                    <td className="p-3.5 text-emerald-400 font-semibold">Incluido</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-semibold text-white">Tráfico orgánico desde directorio PY</td>
                    <td className="p-3.5">No</td>
                    <td className="p-3.5">No</td>
                    <td className="p-3.5 text-emerald-400 font-semibold">Sí, en Google y DirectorioPY</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-semibold text-white">Moneda y pago en Paraguay</td>
                    <td className="p-3.5">Gratis</td>
                    <td className="p-3.5">Planes pagos en USD con tarjeta</td>
                    <td className="p-3.5 text-emerald-400 font-semibold">
                      Gs. 0 gratis · Pro desde Gs. 67.000/mes vía SIPAP
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-extrabold text-white">
              5 ajustes clave en WhatsApp Business para cerrar ventas más rápido
            </h2>
            <ol className="list-decimal pl-5 space-y-2.5 text-slate-300">
              <li>
                <strong className="text-white">Cargá tu catálogo con precios claros en Guaraníes (Gs.):</strong>{' '}
                evitá que el cliente abandone por no saber el rango de inversión de tus productos o
                servicios.
              </li>
              <li>
                <strong className="text-white">Creá una respuesta rápida con tu alias SIPAP:</strong>{' '}
                guardá un atajo como <code className="text-amber-300">/pago</code> con tu banco,
                titular y alias SIPAP (CI, RUC o celular) para enviar los datos de transferencia sin
                errores de tipeo.
              </li>
              <li>
                <strong className="text-white">Usá etiquetas de seguimiento:</strong> separá tus chats
                en <em>Presupuesto enviado</em>, <em>Pendiente de pago</em>, <em>Agendado</em> y{' '}
                <em>Cliente habitual</em>.
              </li>
              <li>
                <strong className="text-white">Configurá un mensaje de ausencia útil:</strong> si te
                escriben fuera de horario, dejá un mensaje cordial que incluya el link a tu Mini-Web
                para que puedan ver horarios, galería y ubicación mientras tanto.
              </li>
              <li>
                <strong className="text-white">Actualizá tus estados de WhatsApp:</strong> mostrá
                trabajos recién terminados, promos del día o disponibilidad de turnos con enlace a tu
                Mini-Web.
              </li>
            </ol>
          </section>

          <section className="bg-gradient-to-r from-[#0F172A] to-[#132036] border border-amber-500/30 rounded-2xl p-6 space-y-4">
            <h2 className="text-2xl font-extrabold text-white">
              Activá tu Mini-Web hoy y ordená tu bio de Instagram
            </h2>
            <p className="text-slate-300">
              En DirectorioPY podés publicar gratis (<strong className="text-white">Gs. 0</strong>) o
              elegir la <strong className="text-amber-400">Mini-Web Pro Trimestral (Gs. 160.000 por 3 meses)</strong>{' '}
              con transferencia SIPAP y activación el mismo día en horario comercial. Sin comisiones
              por venta ni intermediarios.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/publicar-comercio"
                className="inline-flex items-center bg-amber-500 hover:bg-amber-400 text-[#060B14] font-extrabold text-sm px-5 py-3 rounded-xl transition-colors"
              >
                Publicar mi negocio ahora →
              </Link>
              <Link
                href="/guias/como-poner-tu-negocio-en-google-maps-paraguay"
                className="inline-flex items-center bg-[#0B1120] hover:bg-[#1E293B] text-white border border-[#27354D] font-semibold text-sm px-5 py-3 rounded-xl transition-colors"
              >
                Leer también: Cómo aparecer en Google Maps
              </Link>
            </div>
          </section>

          <footer className="border-t border-[#27354D] pt-6 flex flex-wrap items-center justify-between gap-4 text-sm">
            <div className="flex flex-wrap gap-3">
              <Link href="/ciudad/asuncion" className="text-amber-400 hover:underline">
                Comercios en Asunción
              </Link>
              <Link href="/ciudad/ciudad-del-este" className="text-amber-400 hover:underline">
                Ciudad del Este
              </Link>
              <Link href="/ciudad/encarnacion" className="text-amber-400 hover:underline">
                Encarnación
              </Link>
              <Link href="/ciudad/luque" className="text-amber-400 hover:underline">
                Luque
              </Link>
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
