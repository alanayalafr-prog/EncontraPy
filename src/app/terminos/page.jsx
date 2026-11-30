import TermsConditions from '@/components/TermsConditions';
import { SITE_URL, buildBreadcrumbSchema } from '@/utils/seoData';

export const metadata = {
  title: { absolute: 'Términos y Condiciones de Uso | DirectorioPY' },
  description:
    'Leé los Términos y Condiciones de DirectorioPY Paraguay sobre publicación de comercios, verificación de fichas, planes SIPAP y responsabilidades de uso.',
  alternates: {
    canonical: `${SITE_URL}/terminos`,
  },
  openGraph: {
    title: 'Términos y Condiciones | DirectorioPY',
    description:
      'Condiciones de uso, publicación de comercios, verificación de identidad y planes SIPAP en DirectorioPY Paraguay.',
    url: `${SITE_URL}/terminos`,
    siteName: 'DirectorioPY',
    images: [{ url: `${SITE_URL}/og-image.jpg`, width: 1200, height: 630, alt: 'Términos y Condiciones DirectorioPY' }],
    locale: 'es_PY',
    type: 'website',
  },
};

export default function Page() {
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Inicio', url: SITE_URL },
    { name: 'Términos y Condiciones', url: `${SITE_URL}/terminos` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <TermsConditions />
    </>
  );
}
