import {
  SITE_URL,
  MIN_BUSINESSES_FOR_HUB_INDEX,
  MIN_BUSINESSES_FOR_CROSS_HUB_INDEX,
  fetchAllActiveBusinesses,
  getBusinessSlug,
  getCategoryUrl,
  getCityUrl,
  getCrossHubUrl,
} from '@/utils/seoData';
import { CATEGORIES } from '@/data/businesses';

// Revalidar el sitemap cada hora para reflejar comercios nuevos sin redeploy
export const revalidate = 3600;

export default async function sitemap() {
  const businesses = await fetchAllActiveBusinesses('id, name, category, city, created_at');

  const categoryCounts = {};
  const cityCounts = {};
  const crossCounts = {};

  for (const b of businesses) {
    if (b.category) {
      categoryCounts[b.category] = (categoryCounts[b.category] || 0) + 1;
    }
    if (b.city) {
      cityCounts[b.city] = (cityCounts[b.city] || 0) + 1;
    }
    if (b.category && b.city) {
      const k = `${b.category}:${b.city}`;
      crossCounts[k] = (crossCounts[k] || 0) + 1;
    }
  }

  const latestDate =
    businesses.length > 0 && businesses[0]?.created_at
      ? new Date(businesses[0].created_at)
      : new Date('2026-11-30T00:00:00Z');

  // 1. Páginas principales, guías B2B e institucionales
  const staticEntries = [
    {
      url: SITE_URL,
      lastModified: latestDate,
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${SITE_URL}/publicar-comercio`,
      lastModified: latestDate,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/guias`,
      lastModified: new Date('2026-11-30T00:00:00Z'),
      changeFrequency: 'weekly',
      priority: 0.75,
    },
    {
      url: `${SITE_URL}/guias/como-poner-tu-negocio-en-google-maps-paraguay`,
      lastModified: new Date('2026-11-30T00:00:00Z'),
      changeFrequency: 'monthly',
      priority: 0.75,
    },
    {
      url: `${SITE_URL}/guias/como-vender-mas-por-whatsapp-mini-web-instagram-paraguay`,
      lastModified: new Date('2026-11-30T00:00:00Z'),
      changeFrequency: 'monthly',
      priority: 0.75,
    },
    {
      url: `${SITE_URL}/contacto`,
      lastModified: new Date('2026-11-30T00:00:00Z'),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/privacidad`,
      lastModified: new Date('2026-11-30T00:00:00Z'),
      changeFrequency: 'monthly',
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/terminos`,
      lastModified: new Date('2026-11-30T00:00:00Z'),
      changeFrequency: 'monthly',
      priority: 0.3,
    },
  ];

  // 2. Hubs de Rubro (solo con >= 3 comercios activos)
  const categoryEntries = CATEGORIES.filter(
    (c) => c.id !== 'todos' && (categoryCounts[c.id] || 0) >= MIN_BUSINESSES_FOR_HUB_INDEX
  ).map((c) => ({
    url: getCategoryUrl(c.id),
    lastModified: latestDate,
    changeFrequency: 'daily',
    priority: 0.85,
  }));

  // 3. Hubs de Ciudad (solo con >= 3 comercios activos, slugs canónicos con guion)
  const cityEntries = Object.entries(cityCounts)
    .filter(([, count]) => count >= MIN_BUSINESSES_FOR_HUB_INDEX)
    .map(([cityId]) => ({
      url: getCityUrl(cityId),
      lastModified: latestDate,
      changeFrequency: 'daily',
      priority: 0.85,
    }));

  // 4. Cruces hiperlocales Rubro × Ciudad (solo con >= 5 comercios activos)
  const crossEntries = Object.entries(crossCounts)
    .filter(([, count]) => count >= MIN_BUSINESSES_FOR_CROSS_HUB_INDEX)
    .map(([key]) => {
      const [categoryId, cityId] = key.split(':');
      return {
        url: getCrossHubUrl(categoryId, cityId),
        lastModified: latestDate,
        changeFrequency: 'daily',
        priority: 0.82,
      };
    });

  // 5. Mini-Webs canónicas únicas (/c/[slug], sin duplicar /publicacion/[id])
  const businessEntries = businesses.map((b) => {
    const slug = getBusinessSlug(b);
    const lastModified = b.created_at ? new Date(b.created_at) : latestDate;
    return {
      url: `${SITE_URL}/c/${slug}`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.8,
    };
  });

  return [...staticEntries, ...categoryEntries, ...cityEntries, ...crossEntries, ...businessEntries];
}
