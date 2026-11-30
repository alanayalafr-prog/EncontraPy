/**
 * Utilidades para URLs amigables (Mini-Web / Tarjeta Digital),
 * slugs canónicos de ciudades/rubros y limpieza de nombres de comercios.
 */

export const SITE_URL = 'https://www.directoriopy.com';

/**
 * Mapa canónico entre IDs internos de CITIES (src/data/businesses.js / Supabase)
 * y slugs SEO limpios con guion medio.
 */
export const CITY_ID_TO_SLUG = {
  asuncion: 'asuncion',
  cde: 'ciudad-del-este',
  luque: 'luque',
  san_lorenzo: 'san-lorenzo',
  capiata: 'capiata',
  lambare: 'lambare',
  fernando_de_la_mora: 'fernando-de-la-mora',
  limpio: 'limpio',
  nemby: 'nemby',
  encarnacion: 'encarnacion',
  mariano_roque_alonso: 'mariano-roque-alonso',
  pedro_juan_caballero: 'pedro-juan-caballero',
  villa_elisa: 'villa-elisa',
  coronel_oviedo: 'coronel-oviedo',
  villarrica: 'villarrica',
};

export const CITY_SLUG_TO_ID = Object.fromEntries(
  Object.entries(CITY_ID_TO_SLUG).map(([id, slug]) => [slug, id])
);

/**
 * Limpia nombres copiados de Google Maps para que suenen naturales en títulos SEO y WhatsApp.
 */
export function getHumanBusinessName(rawName) {
  if (!rawName || typeof rawName !== 'string') return 'su comercio';

  let name = rawName.trim();

  // Cortar después de separadores típicos de títulos SEO de Google Maps: |, -, –, —, •
  const separatorMatch = name.split(/\s*[|–—•]\s*|\s+-\s+/);
  if (separatorMatch[0] && separatorMatch[0].trim().length >= 3) {
    name = separatorMatch[0].trim();
  }

  // Cortar eslóganes tras coma si la primera parte ya es un nombre válido
  const commaParts = name.split(',');
  if (commaParts.length > 1 && commaParts[0].trim().length >= 3) {
    name = commaParts[0].trim();
  }

  // Quitar sufijos promocionales comunes ("Urgencias 24hs", "24 horas", "24/7")
  name = name
    .replace(/\b(urgencias?\s*)?(24\s*\/?\s*7|24\s*hs\.?|24\s*horas)\b/gi, '')
    .replace(/\s*\(\s*\)\s*/g, ' ')
    .replace(/[.,;:\-–—]+$/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

  return name || rawName.trim();
}

/**
 * Convierte un texto en slug URL-safe en minúsculas.
 */
export function slugifyText(text) {
  if (!text || typeof text !== 'string') return 'comercio';
  const slug = text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
    .replace(/-+$/g, '');

  return slug || 'comercio';
}

/**
 * Genera el slug único de la Mini-Web de un comercio: ej. "veterinaria-garpet-42"
 */
export function getBusinessSlug(business) {
  if (!business) return '';
  const baseName = getHumanBusinessName(business.name || 'comercio');
  const baseSlug = slugifyText(baseName);
  const idPart = business.id !== undefined && business.id !== null ? String(business.id).trim() : '';

  if (!idPart) return baseSlug;
  return `${baseSlug}-${idPart}`;
}

/**
 * Extrae el posible ID desde un slug tipo "veterinaria-garpet-42" o "serviclimaluque-b2" o "42".
 */
export function extractIdFromSlug(slug) {
  if (!slug || typeof slug !== 'string') return null;
  const trimmed = slug.trim();

  if (/^\d+$/.test(trimmed)) return trimmed;
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(trimmed)) {
    return trimmed;
  }

  const uuidMatch = trimmed.match(/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i);
  if (uuidMatch) return uuidMatch[1];

  const numMatch = trimmed.match(/-(\d+)$/);
  if (numMatch) return numMatch[1];

  const shortIdMatch = trimmed.match(/-(b\d+)$/i);
  if (shortIdMatch) return shortIdMatch[1];

  return null;
}

/**
 * Retorna la ruta relativa de la Mini-Web de un comercio.
 */
export function getMiniWebPath(business, { isSample = false } = {}) {
  const slug = getBusinessSlug(business);
  if (!slug) return '/';
  return isSample ? `/c/${slug}?muestra=1` : `/c/${slug}`;
}

/**
 * Retorna la URL absoluta de la Mini-Web de un comercio.
 */
export function getMiniWebUrl(business, { isSample = false, baseUrl = SITE_URL } = {}) {
  const path = getMiniWebPath(business, { isSample });
  return `${baseUrl.replace(/\/$/, '')}${path}`;
}

/**
 * Convierte un ID interno de ciudad (ej. 'cde', 'san_lorenzo') a slug SEO con guion.
 */
export function getCitySlug(cityId) {
  if (!cityId || cityId === 'todas') return '';
  if (CITY_ID_TO_SLUG[cityId]) return CITY_ID_TO_SLUG[cityId];
  return slugifyText(String(cityId).replace(/_/g, ' '));
}

/**
 * Resuelve un slug de URL (ej. 'ciudad-del-este', 'san-lorenzo' o alias legacy 'cde') a su ID interno.
 */
export function getCityIdFromSlug(slug) {
  if (!slug || typeof slug !== 'string') return null;
  const normalized = slug.toLowerCase().trim();
  if (CITY_SLUG_TO_ID[normalized]) return CITY_SLUG_TO_ID[normalized];
  if (CITY_ID_TO_SLUG[normalized]) return normalized;
  return null;
}

export function getCityPath(cityId) {
  const slug = getCitySlug(cityId);
  return slug ? `/ciudad/${slug}` : '/';
}

export function getCityUrl(cityId, baseUrl = SITE_URL) {
  return `${baseUrl.replace(/\/$/, '')}${getCityPath(cityId)}`;
}

export function getCategoryPath(categoryId) {
  if (!categoryId || categoryId === 'todos') return '/';
  return `/rubro/${slugifyText(categoryId)}`;
}

export function getCategoryUrl(categoryId, baseUrl = SITE_URL) {
  return `${baseUrl.replace(/\/$/, '')}${getCategoryPath(categoryId)}`;
}

export function getCrossHubPath(categoryId, cityId) {
  if (!categoryId || categoryId === 'todos') return getCityPath(cityId);
  const citySlug = getCitySlug(cityId);
  if (!citySlug) return getCategoryPath(categoryId);
  return `/rubro/${slugifyText(categoryId)}/${citySlug}`;
}

export function getCrossHubUrl(categoryId, cityId, baseUrl = SITE_URL) {
  return `${baseUrl.replace(/\/$/, '')}${getCrossHubPath(categoryId, cityId)}`;
}
