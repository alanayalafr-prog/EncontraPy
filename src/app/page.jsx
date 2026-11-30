import Hero from '@/components/Hero';
import HomePageContent from '@/components/HomePageContent';
import {
  SITE_URL,
  HOME_BUSINESS_SELECT_COLUMNS,
  buildHomeGraphSchema,
  fetchAllActiveBusinesses,
} from '@/utils/seoData';

// ISR de 5 minutos para mejor TTFB, caché en Vercel y Core Web Vitals
export const revalidate = 300;

export const metadata = {
  alternates: {
    canonical: SITE_URL,
  },
};

export default async function Page() {
  const processedBusinesses = await fetchAllActiveBusinesses(HOME_BUSINESS_SELECT_COLUMNS);
  const homeGraphSchema = buildHomeGraphSchema();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeGraphSchema) }}
      />
      {/* Render 100% SSR sin Suspense bloqueante: H1 + tarjetas + enlaces /c/ en el HTML inicial */}
      <Hero />
      <HomePageContent initialBusinesses={processedBusinesses} />
    </>
  );
}
