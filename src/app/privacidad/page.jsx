import PrivacyPolicy from '@/components/PrivacyPolicy';
import { SITE_URL, buildBreadcrumbSchema } from '@/utils/seoData';

export const metadata = {
  title: { absolute: 'Política de Privacidad y Datos | DirectorioPY' },
  description:
    'Consultá cómo recopilamos, protegemos y gestionamos los datos de comercios y visitantes en DirectorioPY Paraguay, incluyendo rectificación y baja de fichas.',
  alternates: {
    canonical: `${SITE_URL}/privacidad`,
  },
  openGraph: {
    title: 'Política de Privacidad | DirectorioPY',
    description:
      'Transparencia sobre el tratamiento de datos de comercios y visitantes en DirectorioPY Paraguay.',
    url: `${SITE_URL}/privacidad`,
    siteName: 'DirectorioPY',
    images: [{ url: `${SITE_URL}/og-image.jpg`, width: 1200, height: 630, alt: 'Política de Privacidad DirectorioPY' }],
    locale: 'es_PY',
    type: 'website',
  },
};

export default function Page() {
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Inicio', url: SITE_URL },
    { name: 'Política de Privacidad', url: `${SITE_URL}/privacidad` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <PrivacyPolicy />
    </>
  );
}
