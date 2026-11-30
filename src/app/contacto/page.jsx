import ContactAbout from '@/components/ContactAbout';
import { SITE_URL, buildBreadcrumbSchema } from '@/utils/seoData';

export const metadata = {
  title: { absolute: 'Quiénes Somos y Contacto en Paraguay | DirectorioPY' },
  description:
    'Conocé al equipo de DirectorioPY en Paraguay. Contactá a nuestro soporte por WhatsApp para publicar tu comercio, activar tu Mini-Web o actualizar tus datos.',
  alternates: {
    canonical: `${SITE_URL}/contacto`,
  },
  openGraph: {
    title: 'Quiénes Somos y Contacto | DirectorioPY Paraguay',
    description:
      'Soporte humano en Paraguay para publicar tu comercio, verificar tu ficha y activar tu Mini-Web por transferencia SIPAP.',
    url: `${SITE_URL}/contacto`,
    siteName: 'DirectorioPY',
    images: [{ url: `${SITE_URL}/og-image.jpg`, width: 1200, height: 630, alt: 'Contacto DirectorioPY Paraguay' }],
    locale: 'es_PY',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Contacto y Soporte | DirectorioPY Paraguay',
    description:
      'Escribinos directo por WhatsApp para publicar o actualizar tu comercio en DirectorioPY.',
    images: [`${SITE_URL}/og-image.jpg`],
  },
};

export default function Page() {
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Inicio', url: SITE_URL },
    { name: 'Contacto', url: `${SITE_URL}/contacto` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <ContactAbout />
    </>
  );
}
