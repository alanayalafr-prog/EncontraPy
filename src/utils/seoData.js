import { supabase } from '@/config/supabase';
import { CATEGORIES, CITIES } from '@/data/businesses';
import {
  SITE_URL,
  getBusinessSlug,
  getCategoryPath,
  getCategoryUrl,
  getCityPath,
  getCitySlug,
  getCityUrl,
  getCrossHubPath,
  getCrossHubUrl,
  getHumanBusinessName,
  getMiniWebUrl,
} from '@/utils/slugUtils';
import {
  getCompactWorkingHours,
  getDistinctZone,
  getRepresentativeImage,
} from '@/utils/businessUtils';

export const MIN_BUSINESSES_FOR_HUB_INDEX = 3;
export const MIN_BUSINESSES_FOR_CROSS_HUB_INDEX = 5;

export const HOME_BUSINESS_SELECT_COLUMNS =
  'id, name, category, niche, city, cityName, zone, address, description, phone, whatsappNumber, whatsappDefaultMessage, workingHours, image, gallery, plan, isVerified, expires_at, tags, created_at';

/**
 * Excluye fichas demo internas que no deben mostrarse ni indexarse.
 */
export function isDemoBusiness(business) {
  return /agroganadera del chaco/i.test(business?.name || '');
}

/**
 * Aplica vencimiento automático del plan de pago SIN revocar la insignia de identidad verificada
 * (la verificación de identidad es independiente del plan contratado).
 */
export function applyPlanExpiration(rawBusiness) {
  if (!rawBusiness) return rawBusiness;
  const plan = (rawBusiness.plan || '').toLowerCase();
  let normalized = rawBusiness;
  if ((plan === 'pro' || plan === 'premium' || plan === 'pro_trimestral') && rawBusiness.expires_at) {
    const expirationDate = new Date(rawBusiness.expires_at);
    if (!Number.isNaN(expirationDate.getTime()) && new Date() > expirationDate) {
      normalized = {
        ...rawBusiness,
        plan: 'free',
        instagram: '',
        website: '',
        gallery: [],
      };
    }
  }
  const cleanDesc = getCleanBusinessDescription(normalized);
  const representativeImg = getRepresentativeImage(normalized);
  if (normalized.description !== cleanDesc || normalized.image !== representativeImg) {
    normalized = {
      ...normalized,
      description: cleanDesc,
      image: representativeImg,
    };
  }
  return normalized;
}

const CATEGORY_LABEL_MAP = Object.fromEntries(
  CATEGORIES.filter((c) => c.id !== 'todos').map((c) => [c.id, c.label])
);

export function processActiveBusinesses(rows = []) {
  return (Array.isArray(rows) ? rows : [])
    .filter((b) => !isDemoBusiness(b))
    .map((b) => {
      const normalized = applyPlanExpiration(b);
      if (!normalized.categoryLabel && normalized.category && CATEGORY_LABEL_MAP[normalized.category]) {
        return { ...normalized, categoryLabel: CATEGORY_LABEL_MAP[normalized.category] };
      }
      return normalized;
    });
}

/**
 * Limpia descripciones internas de scraping o placeholders genéricos para no exponerlos
 * ni a los visitantes ni en meta descriptions / JSON-LD.
 */
const SCRAPED_OR_GENERIC_DESC_RE =
  /capturado desde google places|pendiente de validaci[oó]n comercial|comercio registrado en directoriopy/i;

export function getCleanBusinessDescription(business) {
  if (!business) {
    return 'Comercio local en Paraguay disponible para consultas directas por WhatsApp en DirectorioPY.';
  }

  const raw = typeof business.description === 'string' ? business.description.trim() : '';
  if (raw.length >= 30 && !SCRAPED_OR_GENERIC_DESC_RE.test(raw)) {
    return raw;
  }

  const displayName = getHumanBusinessName(business.name);
  const city = business.cityName || 'Paraguay';
  const distinctZone = getDistinctZone(business);
  const zonePart = distinctZone ? ` (${distinctZone})` : '';
  const niche = business.niche || business.categoryLabel || 'comercio y servicios locales';
  const compactHours = getCompactWorkingHours(business.workingHours);
  const hoursPart =
    compactHours.length > 4 && compactHours.length <= 65
      ? ` Horarios: ${compactHours}.`
      : '';

  return `${displayName} ofrece servicios de ${niche} en ${city}${zonePart}.${hoursPart} Consultá ubicación GPS y escribí directo por WhatsApp sin intermediarios.`;
}

/**
 * Construye una meta description SEO de ~130–155 caracteres en una sola línea para fichas /c/[slug].
 */
export function buildBusinessMetaDescription(business) {
  const displayName = getHumanBusinessName(business?.name);
  const city = business?.cityName || 'Paraguay';
  const niche = business?.niche || business?.categoryLabel || 'servicios locales';
  const clean = getCleanBusinessDescription(business).replace(/\s+/g, ' ').trim();

  let text = clean;
  if (text.length < 110) {
    text = `${displayName} en ${city} (${niche}). ${clean} Horarios, mapa GPS y WhatsApp directo.`;
  }

  text = text.replace(/\s+/g, ' ').trim();

  if (text.length > 158) {
    text = `${text.slice(0, 155).replace(/\s+\S*$/, '')}...`;
  }
  return text;
}

/**
 * Construye un <title> compacto (<= 60 chars ideal) incluyendo rubro y ciudad.
 */
export function buildBusinessTitle(business) {
  const displayName = getHumanBusinessName(business?.name);
  const city = business?.cityName || 'Paraguay';
  const catObj = CATEGORIES.find((c) => c.id === business?.category);
  const shortCat = catObj?.label || business?.categoryLabel || 'Comercio';

  const withCat = `${displayName} — ${shortCat} en ${city} | DirectorioPY`;
  if (withCat.length <= 62) return withCat;

  const withCity = `${displayName} en ${city} | DirectorioPY`;
  if (withCity.length <= 62) return withCity;

  const trimmedName = displayName.slice(0, 34).trim();
  return `${trimmedName} — ${city} | DirectorioPY`;
}

/**
 * Convierte cualquier ruta de imagen (relativa o absoluta) a URL absoluta válida para OG y JSON-LD.
 */
export function getAbsoluteImageUrl(imageSrc) {
  if (!imageSrc || typeof imageSrc !== 'string' || imageSrc.startsWith('data:')) {
    return `${SITE_URL}/og-image.jpg`;
  }
  if (imageSrc.startsWith('http://') || imageSrc.startsWith('https://')) {
    return imageSrc;
  }
  if (imageSrc.startsWith('/')) {
    return `${SITE_URL}${imageSrc}`;
  }
  return `${SITE_URL}/og-image.jpg`;
}

/**
 * Devuelve un objeto de imagen Open Graph compatible con WhatsApp/Meta:
 * - Para Unsplash, fuerza fm=jpg y 1200x630 (evita que auto=format devuelva image/avif, no soportado por WhatsApp).
 * - Para /og-image.jpg, declara 1200x630 y image/jpeg.
 */
export function getSocialOgImageMetadata(imageSrc, alt = 'DirectorioPY') {
  const absoluteUrl = getAbsoluteImageUrl(imageSrc);

  try {
    const parsed = new URL(absoluteUrl);
    if (parsed.hostname === 'images.unsplash.com') {
      const photoMatch = parsed.pathname.match(/^\/(photo-[a-zA-Z0-9-]+)$/);
      if (photoMatch) {
        return {
          url: `${SITE_URL}/og/u/${photoMatch[1]}.jpg`,
          width: 800,
          height: 420,
          type: 'image/jpeg',
          alt,
        };
      }
      parsed.searchParams.delete('auto');
      parsed.searchParams.set('fm', 'jpg');
      parsed.searchParams.set('fit', 'crop');
      parsed.searchParams.set('w', '800');
      parsed.searchParams.set('h', '420');
      parsed.searchParams.set('q', '70');
      return {
        url: parsed.toString(),
        width: 800,
        height: 420,
        type: 'image/jpeg',
        alt,
      };
    }

    if (parsed.pathname === '/og-image.jpg') {
      return {
        url: absoluteUrl,
        width: 1200,
        height: 630,
        type: 'image/jpeg',
        alt,
      };
    }

    const lowerPath = parsed.pathname.toLowerCase();
    const mimeType = lowerPath.endsWith('.png')
      ? 'image/png'
      : lowerPath.endsWith('.webp')
        ? 'image/webp'
        : lowerPath.endsWith('.jpg') || lowerPath.endsWith('.jpeg')
          ? 'image/jpeg'
          : undefined;

    return {
      url: absoluteUrl,
      ...(mimeType ? { type: mimeType } : {}),
      alt,
    };
  } catch {
    return {
      url: `${SITE_URL}/og-image.jpg`,
      width: 1200,
      height: 630,
      type: 'image/jpeg',
      alt,
    };
  }
}

/**
 * Determina si una URL puede ser optimizada de forma segura por next/image
 * (rutas locales, images.unsplash.com y Supabase Storage configurados en next.config.mjs).
 */
export function isOptimizableImageUrl(src) {
  if (!src || typeof src !== 'string') return false;
  if (src.startsWith('/')) return true;
  if (src.startsWith('data:')) return false;
  try {
    const { hostname } = new URL(src);
    return hostname === 'images.unsplash.com' || hostname.endsWith('.supabase.co');
  } catch {
    return false;
  }
}

/**
 * Datos editoriales únicos y verificados para los 4 Hubs de Rubro (/rubro/[rubro]).
 */
export const CATEGORY_SEO_DATA = {
  oficios: {
    id: 'oficios',
    slug: 'oficios',
    label: 'Oficios y Servicios',
    title: 'Oficios y Servicios en Paraguay por WhatsApp | DirectorioPY',
    description:
      'Encontrá electricistas 24hs, técnicos de aire acondicionado y plomeros en Asunción, Luque, San Lorenzo, Lambaré y más. Contactá directo por WhatsApp.',
    h1: 'Oficios y servicios del hogar en Paraguay: contactá directo por WhatsApp',
    introParagraphs: [
      'Cuando surge una urgencia eléctrica, una fuga de agua o necesitás mantenimiento preventivo de tu aire acondicionado Split o Inverter, perder tiempo llamando a números desactualizados o esperando intermediarios no es una opción. En esta guía de Oficios y Servicios de DirectorioPY reunimos técnicos, talleres y prestadores locales de Asunción, Fernando de la Mora, Luque, San Lorenzo, Lambaré, Ciudad del Este y Encarnación para que consultes presupuesto directo por WhatsApp.',
      'Cada ficha incluye zona de cobertura, horarios de atención en hora oficial de Paraguay y acceso rápido al mapa GPS o llamada directa, sin comisiones ocultas ni registros obligatorios para el cliente. Antes de confirmar un servicio a domicilio, te recomendamos consultar por WhatsApp el alcance del trabajo, si la visita para presupuesto tiene costo y qué garantía cubre la reparación.',
    ],
    subSpecialties: [
      'Refrigeración y Climatización (instalación, limpieza de Split y mantenimiento)',
      'Electricidad Industrial, Residencial y Urgencias 24hs',
      'Plomería, Hidráulica y Destape de Cañerías',
      'Talleres mecánicos, cerrajería, herrería, pintura, carpintería y mantenimiento general',
    ],
    tips: [
      'Enviá una foto o video breve del problema por WhatsApp para recibir una orientación más precisa antes de la visita.',
      'Consultá si los repuestos o la carga de gas refrigerante se cotizan aparte de la mano de obra.',
      'Confirmá la cobertura en tu barrio y el horario disponible, especialmente en sábados o urgencias nocturnas.',
    ],
  },
  salud: {
    id: 'salud',
    slug: 'salud',
    label: 'Salud Privada',
    title: 'Salud Privada en Paraguay: Clínicas y Turnos | DirectorioPY',
    description:
      'Buscá sanatorios, clínicas odontológicas, laboratorios y consultorios médicos en Asunción, CDE, Encarnación, Luque y San Lorenzo. Turnos por WhatsApp.',
    h1: 'Salud privada en Paraguay: sanatorios, clínicas, odontología y laboratorios',
    introParagraphs: [
      'Encontrar un consultorio odontológico, un laboratorio de análisis clínicos, una farmacia o una clínica médica confiable cerca de tu barrio debería ser rápido y claro. En DirectorioPY agrupamos prestadores de Salud Privada de Asunción, Luque, San Lorenzo, Ciudad del Este, Encarnación y otras localidades de Paraguay con acceso directo a sus canales de contacto, dirección física y horarios habituales.',
      'A través de cada Mini-Web podés abrir el GPS para llegar al consultorio, guardar el contacto en tu teléfono en formato vCard o escribir directamente para consultar disponibilidad de turnos, especialidades atendidas y convenios con prepagas locales.',
    ],
    subSpecialties: [
      'Consultorios Médicos Multidisciplinarios y Sanatorios Privados',
      'Odontología General, Ortodoncia, Implantes y Estética Dental',
      'Laboratorios de Análisis Clínicos y Estudios de Diagnóstico',
      'Farmacias y Atención de Proximidad',
    ],
    tips: [
      'Consultá previamente qué seguros médicos o prepagas locales acepta la clínica y si requiere agendamiento previo.',
      'Verificá los horarios de atención de los sábados y las indicaciones de preparación si vas a realizarte análisis clínicos.',
    ],
    ymylDisclaimer:
      'Aviso importante: DirectorioPY es un directorio informativo de contacto de comercios y centros de salud en Paraguay. No brinda diagnóstico ni asesoramiento médico. Ante una emergencia médica grave, acudí inmediatamente al servicio de urgencias más cercano.',
  },
  gastronomia: {
    id: 'gastronomia',
    slug: 'gastronomia',
    label: 'Gastronomía y Eventos',
    title: 'Gastronomía, Catering y Asados en Paraguay | DirectorioPY',
    description:
      'Encontrá catering, asado a domicilio, parrilleros, restaurantes y rotiserías en Asunción, Gran Asunción y Paraguay. Pedí presupuesto por WhatsApp hoy.',
    h1: 'Gastronomía y eventos en Paraguay: catering, asado a domicilio y locales',
    introParagraphs: [
      'Ya sea que estés organizando un cumpleaños, una reunión empresarial con servicio de asado a domicilio o buscando un restaurante, pizzería, lomitería o rotisería en tu barrio, en DirectorioPY podés comunicarte directamente con el comercio por WhatsApp sin recargos ni comisiones de plataformas intermediarias.',
      'Reunimos locales gastronómicos y servicios de catering en Asunción, Ciudad del Este, Encarnación, Gran Asunción y más ciudades del país. En cada ficha encontrás ubicación exacta en mapa, horarios de atención y contacto inmediato para reservar mesa, pedir menú del día o cotizar tu evento.',
    ],
    subSpecialties: [
      'Catering, Parrilleros y Asado a Domicilio para Eventos',
      'Restaurantes, Churrasquerías y Comida Tradicional Paraguaya',
      'Pizzerías, Lomiterías, Hamburgueserías y Rotiserías de Barrio',
      'Salones y Servicios Complementarios para Cumpleaños y Reuniones',
    ],
    tips: [
      'Para servicios de asado y catering, consultá con anticipación si incluyen parrilla móvil, carbón, mozos y guarniciones típicas (sopa paraguaya, chipa guazú, mandioca).',
      'Indicá fecha, barrio y cantidad aproximada de invitados al pedir presupuesto por WhatsApp.',
    ],
  },
  agro: {
    id: 'agro',
    slug: 'agro',
    label: 'Agro e Insumos',
    title: 'Agro, Insumos y Veterinarias en Paraguay | DirectorioPY',
    description:
      'Contactá agroveterinarias, vacunas ganaderas, balanceados, semillas y repuestos agrícolas en Encarnación, CDE, Asunción, Luque y San Lorenzo por WhatsApp.',
    h1: 'Agro e insumos en Paraguay: veterinarias rurales, balanceados y maquinaria',
    introParagraphs: [
      'El sector agropecuario y ganadero de Paraguay necesita respuestas rápidas sobre disponibilidad de stock, asesoramiento técnico y ubicación exacta sobre corredores viales para retirar insumos sin demoras. En DirectorioPY conectamos a productores, fincas y familias rurales directamente con agroveterinarias, distribuidoras de nutrición animal y casas de insumos agrícolas mediante WhatsApp.',
      'Explorá comercios especializados en Fernando de la Mora, Asunción, Encarnación, Ciudad del Este, Luque y San Lorenzo con horarios actualizados, dirección GPS y contacto directo con el mostrador o equipo técnico del local.',
    ],
    subSpecialties: [
      'Veterinarias Rurales, Sanidad Animal y Vacunas Ganaderas',
      'Alimentos Balanceados, Sales Minerales y Nutrición Animal',
      'Semillas, Fertilizantes y Defensivos Agrícolas',
      'Maquinaria Agrícola, Repuestos y Herramientas para Finca',
    ],
    tips: [
      'Confirmá por WhatsApp la disponibilidad de cadena de frío para vacunas ganaderas y la planificación acorde al calendario sanitario oficial (SENACSA).',
      'Consultá opciones de retiro en local o envío/encomienda hacia el interior y coordiná tratamientos veterinarios con profesionales acreditados.',
    ],
  },
};

/**
 * Datos editoriales y geográficos únicos para las ciudades de Paraguay (/ciudad/[ciudad]).
 */
export const CITY_SEO_DATA = {
  asuncion: {
    id: 'asuncion',
    slug: 'asuncion',
    label: 'Asunción',
    title: 'Comercios y Servicios en Asunción, Paraguay | DirectorioPY',
    description:
      'Guía de comercios y servicios en Asunción: oficios 24hs, salud privada, gastronomía y agro por barrio. Horarios, mapa GPS y contacto directo por WhatsApp.',
    zones: ['Centro', 'Villa Morra', 'Las Mercedes', 'Carmelitas', 'Sajonia', 'Barrio Jara', 'Recoleta', 'Madame Lynch'],
    nearbyIds: ['fernando_de_la_mora', 'lambare', 'luque', 'san_lorenzo'],
    intro:
      'Asunción concentra la mayor variedad de servicios profesionales, clínicas, comercios gastronómicos y técnicos a domicilio del país. En esta guía local de DirectorioPY encontrás comercios activos en barrios como Villa Morra, Las Mercedes, Carmelitas, Sajonia, Recoleta, Barrio Jara y el Centro, con mapa GPS, estado de horarios en tiempo real y contacto directo por WhatsApp sin intermediarios.',
  },
  fernando_de_la_mora: {
    id: 'fernando_de_la_mora',
    slug: 'fernando-de-la-mora',
    label: 'Fernando de la Mora',
    title: 'Comercios y Servicios en Fernando de la Mora | DirectorioPY',
    description:
      'Encontrá comercios, técnicos, agro e insumos y servicios en Fernando de la Mora (Zona Norte y Zona Sur). Horarios, mapa GPS y contacto directo por WhatsApp.',
    zones: ['Zona Norte', 'Zona Sur', 'Av. Mariscal López', 'Av. Eusebio Ayala', 'Acceso Sur', 'Santa Teresa'],
    nearbyIds: ['asuncion', 'san_lorenzo', 'luque', 'lambare'],
    intro:
      'Ubicada en el corazón de Gran Asunción entre ejes estratégicos como Mariscal López, Eusebio Ayala y Acceso Sur, Fernando de la Mora reúne talleres, prestadores de oficios, distribuidoras de insumos y comercios de cercanía tanto en Zona Norte como en Zona Sur. Explorá fichas actualizadas y contactá directo por WhatsApp con cada negocio.',
  },
  encarnacion: {
    id: 'encarnacion',
    slug: 'encarnacion',
    label: 'Encarnación',
    title: 'Comercios y Servicios en Encarnación, Paraguay | DirectorioPY',
    description:
      'Explorá comercios, gastronomía, salud privada y agroveterinarias en Encarnación, Itapúa. Ubicación GPS, horarios y atención directa por WhatsApp.',
    zones: ['Centro', 'Costanera', 'Ruta 6', 'Av. Irrazábal', 'San Pedro', 'Cambyretá'],
    nearbyIds: ['cde', 'asuncion', 'san_lorenzo'],
    intro:
      'Capital de Itapúa y polo comercial, turístico y agropecuario del sur del país, Encarnación combina locales gastronómicos cerca de la Costanera y el Centro con clínicas y agroveterinarias sobre los accesos de Ruta 6 y Av. Irrazábal. Consultá horarios y escribí por WhatsApp directamente a los comercios locales.',
  },
  cde: {
    id: 'cde',
    slug: 'ciudad-del-este',
    label: 'Ciudad del Este',
    title: 'Comercios y Servicios en Ciudad del Este | DirectorioPY',
    description:
      'Guía de comercios, gastronomía, clínicas y servicios en Ciudad del Este, Alto Paraná. Horarios en vivo, ubicación GPS y contacto directo por WhatsApp.',
    zones: ['Microcentro', 'Área 1', 'Área 4', 'Km 4', 'Supercarretera', 'Km 7'],
    nearbyIds: ['encarnacion', 'asuncion', 'luque'],
    intro:
      'Principal motor comercial de Alto Paraná y la Triple Frontera, Ciudad del Este ofrece opciones de gastronomía, salud privada, servicios técnicos e insumos distribuidos desde el Microcentro y Área 1 hasta Km 4, Km 7 y la Supercarretera. En DirectorioPY accedés al WhatsApp directo y la ubicación exacta de cada comercio.',
  },
  luque: {
    id: 'luque',
    slug: 'luque',
    label: 'Luque',
    title: 'Comercios y Servicios en Luque, Paraguay | DirectorioPY',
    description:
      'Encontrá técnicos, clínicas, oficios y comercios en Luque, Departamento Central. Mapa GPS, horarios actualizados y contacto directo por WhatsApp.',
    zones: ['Centro de Luque', 'Cuarto Barrio', 'Mora Cué', 'Laurelty', 'Autopista Ñu Guasú', 'Ruta Luque-San Lorenzo'],
    nearbyIds: ['asuncion', 'fernando_de_la_mora', 'san_lorenzo', 'lambare'],
    intro:
      'Con rápido crecimiento residencial y comercial en el Departamento Central, Luque cuenta con consultorios de salud privada, técnicos de refrigeración y electricidad, veterinarias y comercios de barrio distribuidos entre el Centro, Cuarto Barrio, Laurelty y Mora Cué. Contactá directo por WhatsApp sin intermediarios.',
  },
  lambare: {
    id: 'lambare',
    slug: 'lambare',
    label: 'Lambaré',
    title: 'Comercios y Servicios en Lambaré, Paraguay | DirectorioPY',
    description:
      'Buscá oficios, plomeros, técnicos y comercios en Lambaré (Cacique Lambaré, Valle Apu’a y más). Horarios, mapa GPS y WhatsApp directo sin comisiones.',
    zones: ['Av. Cacique Lambaré', 'Valle Apu’a', 'San Isidro', 'Puerto Pabla', 'Av. Perón', 'Yacht'],
    nearbyIds: ['asuncion', 'fernando_de_la_mora', 'san_lorenzo', 'luque'],
    intro:
      'Lambaré conecta barrios residenciales clave del área metropolitana a lo largo de Av. Cacique Lambaré, Av. Perón y Valle Apu’a. En esta página reunimos prestadores de oficios y comercios locales con atención rápida en la zona para que consultes disponibilidad y presupuestos directo por WhatsApp.',
  },
  san_lorenzo: {
    id: 'san_lorenzo',
    slug: 'san-lorenzo',
    label: 'San Lorenzo',
    title: 'Comercios y Servicios en San Lorenzo, Paraguay | DirectorioPY',
    description:
      'Directorio de comercios, electricistas 24hs, salud y servicios en San Lorenzo (Centro, Zona Universitaria y Ruta 2). Contacto directo por WhatsApp.',
    zones: ['Centro', 'Zona Universitaria', 'Ruta 2', 'Reducto', 'Barcequillo', 'Laurelty'],
    nearbyIds: ['fernando_de_la_mora', 'luque', 'asuncion', 'lambare'],
    intro:
      'Ciudad universitaria y nodo comercial clave de Central, San Lorenzo concentra servicios técnicos, salud privada y comercios locales alrededor de Julia Miranda Cueto, Ruta 2, Zona Universitaria y Reducto. Encontrá negocios abiertos hoy y escribí por WhatsApp en un toque.',
  },
};

export function getCitySeoConfig(cityId) {
  const cityObj = CITIES.find((c) => c.id === cityId);
  const label = cityObj?.label || cityId;
  const slug = getCitySlug(cityId);

  if (CITY_SEO_DATA[cityId]) {
    return CITY_SEO_DATA[cityId];
  }

  const title =
    label.length > 14
      ? `Comercios y Servicios en ${label} | DirectorioPY`
      : `Comercios y Servicios en ${label}, Paraguay | DirectorioPY`;

  return {
    id: cityId,
    slug,
    label,
    title,
    description: `Encontrá comercios, técnicos, salud y servicios locales en ${label}, Paraguay. Horarios actualizados, mapa GPS y contacto directo por WhatsApp.`,
    zones: [`Centro de ${label}`],
    nearbyIds: ['asuncion', 'fernando_de_la_mora', 'luque', 'san_lorenzo'],
    intro: `Explorá los comercios, profesionales y servicios activos en ${label}, Paraguay. Cada ficha de DirectorioPY te permite verificar horarios, abrir la ubicación en Google Maps y escribir directamente por WhatsApp sin intermediarios ni comisiones.`,
  };
}

/**
 * Trae todos los comercios activos de Supabase paginando de a 1000 filas (para sitemap y hubs).
 */
export async function fetchAllActiveBusinesses(selectColumns = HOME_BUSINESS_SELECT_COLUMNS) {
  const pageSize = 1000;
  let from = 0;
  let allRows = [];

  while (true) {
    const { data, error } = await supabase
      .from('businesses')
      .select(selectColumns)
      .order('created_at', { ascending: false })
      .range(from, from + pageSize - 1);

    if (error) {
      console.error('Error fetching businesses from Supabase:', error.message);
      break;
    }

    if (!data || data.length === 0) break;
    allRows = allRows.concat(data);
    if (data.length < pageSize) break;
    from += pageSize;
  }

  return processActiveBusinesses(allRows);
}

/**
 * Ordenamiento estándar (VIP/Verificado -> Pro -> Gratuito, luego alfabético).
 */
export function sortBusinessesRecommended(businesses = []) {
  const planWeight = { premium: 3, pro_trimestral: 2, pro: 2, gratuito: 1, free: 1 };
  return [...businesses].sort((a, b) => {
    const planA = a.isVerified ? (a.plan || 'free').toLowerCase() : 'free';
    const planB = b.isVerified ? (b.plan || 'free').toLowerCase() : 'free';
    const weightA = planWeight[planA] || 1;
    const weightB = planWeight[planB] || 1;
    if (weightB !== weightA) return weightB - weightA;
    if (Boolean(b.isVerified) !== Boolean(a.isVerified)) {
      return Number(Boolean(b.isVerified)) - Number(Boolean(a.isVerified));
    }
    return (a.name || '').localeCompare(b.name || '');
  });
}

/**
 * JSON-LD: @graph de Organization + WebSite (con SearchAction) para la Home.
 */
export function buildHomeGraphSchema() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: 'DirectorioPY',
        url: SITE_URL,
        logo: {
          '@type': 'ImageObject',
          url: `${SITE_URL}/og-image.jpg`,
          width: 1200,
          height: 630,
        },
        description:
          'Directorio web de comercios, empresas, oficios y servicios locales en Paraguay con Mini-Webs móviles y contacto directo por WhatsApp.',
        areaServed: {
          '@type': 'Country',
          name: 'Paraguay',
        },
        contactPoint: [
          {
            '@type': 'ContactPoint',
            telephone: '+595984043197',
            contactType: 'customer support',
            areaServed: 'PY',
            availableLanguage: ['es'],
          },
        ],
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        name: 'DirectorioPY',
        url: SITE_URL,
        inLanguage: 'es-PY',
        publisher: {
          '@id': `${SITE_URL}/#organization`,
        },
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${SITE_URL}/?q={search_term_string}`,
          },
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };
}

/**
 * JSON-LD: BreadcrumbList.
 */
export function buildBreadcrumbSchema(items = []) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url.startsWith('http') ? item.url : `${SITE_URL}${item.url}`,
    })),
  };
}

/**
 * JSON-LD: CollectionPage + ItemList para Hubs de Rubro y Ciudad.
 */
export function buildHubSchema({ url, name, description, businesses = [] }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${url}#webpage`,
    url,
    name,
    description,
    inLanguage: 'es-PY',
    isPartOf: {
      '@id': `${SITE_URL}/#website`,
    },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: businesses.length,
      itemListElement: businesses.slice(0, 24).map((b, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: getHumanBusinessName(b.name),
        url: getMiniWebUrl(b),
      })),
    },
  };
}

/**
 * JSON-LD: LocalBusiness enriquecido para Mini-Web /c/[slug].
 */
export function buildLocalBusinessSchema(business, { ratingValue = 0, reviewCount = 0 } = {}) {
  const displayName = getHumanBusinessName(business.name);
  const canonicalUrl = getMiniWebUrl(business);
  const absImage = getAbsoluteImageUrl(getRepresentativeImage(business));

  const sameAs = [];
  if (business.instagram) {
    sameAs.push(`https://instagram.com/${String(business.instagram).replace(/^@/, '')}`);
  }
  if (business.facebook) {
    sameAs.push(
      business.facebook.startsWith('http') ? business.facebook : `https://${business.facebook}`
    );
  }
  if (business.website) {
    sameAs.push(
      business.website.startsWith('http') ? business.website : `https://${business.website}`
    );
  }

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': `${canonicalUrl}#business`,
    name: displayName,
    image: absImage,
    url: canonicalUrl,
    description: getCleanBusinessDescription(business),
    currenciesAccepted: 'PYG',
    address: {
      '@type': 'PostalAddress',
      streetAddress: business.address || business.zone || '',
      addressLocality: business.cityName || 'Asunción',
      addressCountry: 'PY',
    },
  };

  const tel = business.phone || (business.whatsappNumber ? `+${String(business.whatsappNumber).replace(/^\+/, '')}` : '');
  if (tel) {
    schema.telephone = tel;
  }

  if (sameAs.length > 0) {
    schema.sameAs = sameAs;
  }

  if (ratingValue > 0 && reviewCount > 0) {
    schema.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue,
      reviewCount,
    };
  }

  return schema;
}

/**
 * Configuración editorial única para cruces hiperlocales /rubro/[rubro]/[ciudad] (Fase 2).
 */
const CROSS_HUB_CUSTOM_COPY = {
  'oficios:asuncion': {
    intro:
      'Encontrá técnicos y oficios del hogar en Asunción con atención directa por WhatsApp: electricistas 24 horas, refrigeración y aire acondicionado Split/Inverter, plomería, talleres y mantenimiento para barrios como Villa Morra, Carmelitas, Sajonia, Recoleta, Las Mercedes y el Centro.',
    localTip:
      'Al consultar por WhatsApp en Asunción, enviá tu barrio y una foto breve del problema o equipo; así el técnico te confirma disponibilidad en el día y si cobra visita de diagnóstico.',
  },
  'gastronomia:asuncion': {
    intro:
      'Descubrí restaurantes, parrillas, catering, asado a domicilio y rotiserías en Asunción para pedir o reservar directo por WhatsApp sin recargos de plataformas intermediarias. Cobertura en zonas gastronómicas como Villa Morra, Carmelitas, Las Mercedes, Paseo Carmelitas y Centro.',
    localTip:
      'Si cotizás asado a domicilio o catering en Asunción, indicá cantidad de invitados, fecha y si el quincho cuenta con parrilla propia o necesitás parrilla móvil.',
  },
  'gastronomia:cde': {
    intro:
      'Explorá opciones de gastronomía, restaurantes, churrasquerías y eventos en Ciudad del Este con horarios visibles, mapa GPS y contacto directo por WhatsApp. Encontrá propuestas en el Microcentro, Área 1, Km 4, Boquerón y corredores de la Supercarretera.',
    localTip:
      'En Ciudad del Este muchos locales tienen horarios diferenciados entre semana y fines de semana comerciales: confirmá reserva o delivery directo por WhatsApp antes de salir.',
  },
  'gastronomia:encarnacion': {
    intro:
      'Encontrá restaurantes, parrillas, pizzerías, rotiserías y servicios de catering en Encarnación con contacto directo por WhatsApp. Opciones cerca de la Costanera, el Centro, Circuito Comercial y barrios residenciales de la capital de Itapúa.',
    localTip:
      'Durante temporada alta de verano y fines de semana largos en Encarnación conviene reservar mesa o encargar catering con anticipación directa por WhatsApp.',
  },
  'agro:fernando_de_la_mora': {
    intro:
      'Contactá agroveterinarias, distribuidoras de balanceados, nutrición animal, sanidad veterinaria e insumos productivos en Fernando de la Mora. Ubicación estratégica sobre Acceso Sur, Mariscal Estigarribia y zonas Norte y Sur para retiro rápido o envíos al interior.',
    localTip:
      'Consultá stock por volumen, presentaciones de bolsas y opciones de entrega a estancias o granjas del departamento Central y el interior directo por WhatsApp.',
  },
  'oficios:fernando_de_la_mora': {
    intro:
      'Buscá electricistas, técnicos de aire acondicionado, plomeros, herreros y talleres de reparación en Fernando de la Mora (Zona Norte y Zona Sur). Contacto directo con prestadores locales sin comisiones ni intermediarios.',
    localTip:
      'Indicá si estás en Zona Norte o Zona Sur de Fernando de la Mora para coordinar visitas técnicas más rápidas sobre ejes como Mariscal López, Zavala Cué o Acceso Sur.',
  },
  'salud:luque': {
    intro:
      'Consultá clínicas privadas, consultorios odontológicos, laboratorios y centros de atención médica en Luque con turno directo por WhatsApp. Cobertura en el Centro de Luque, Cuarto Barrio, Autopista y zonas cercanas al aeropuerto.',
    localTip:
      'Antes de asistir, confirmá por WhatsApp la especialidad disponible, si trabajan con tu seguro médico o prepaga y el horario de atención de sábados por la mañana.',
  },
  'salud:asuncion': {
    intro:
      'Accedé a clínicas odontológicas, consultorios médicos multidisciplinarios, laboratorios clínicos y centros de salud privada en Asunción. Encontrá ubicación GPS, horarios y WhatsApp directo en barrios como Villa Morra, Las Mercedes, Recoleta, Sajonia y el Centro.',
    localTip:
      'Para agilizar tu turno en Asunción, consultá por WhatsApp disponibilidad de agenda, requisitos de preparación en estudios de laboratorio y cobertura de prepagas locales.',
  },
  'oficios:lambare': {
    intro:
      'Encontrá técnicos de refrigeración, electricistas 24 horas, plomeros y servicios de mantenimiento para el hogar en Lambaré. Atención en barrios como Valle Apu\'a, Cacique Lambaré, Kennedy, San Isidro y Puerto Pabla.',
    localTip:
      'Al escribir por WhatsApp, mencioná tu barrio de Lambaré y el tipo de trabajo (instalación, limpieza de Split o urgencia eléctrica) para recibir presupuesto estimado.',
  },
  'oficios:san_lorenzo': {
    intro:
      'Contactá electricistas, técnicos de aire acondicionado, plomeros y talleres de servicios en San Lorenzo. Prestadores activos en el Centro, Zona Universitaria, Barcequillo, Reducto y corredores de la Ruta PY02.',
    localTip:
      'En días de calor extremo o tormentas en San Lorenzo las agendas técnicas se llenan rápido: escribí temprano por WhatsApp confirmando dirección exacta y referencia.',
  },
  'agro:asuncion': {
    intro:
      'Encontrá veterinarias, proveedores de insumos agrícolas, nutrición animal, productos ganaderos y maquinaria vinculados al sector agro en Asunción, con atención corporativa y despacho hacia todo el país.',
    localTip:
      'Consultá por WhatsApp disponibilidad de vacunas bajo cadena de frío, facturación con RUC y coordinación de fletes hacia Chaco, Itapúa o Alto Paraná.',
  },
};

export function getCrossHubSeoConfig(categoryId, cityId) {
  const catSeo = CATEGORY_SEO_DATA[categoryId];
  const citySeo = getCitySeoConfig(cityId);
  if (!catSeo || !citySeo) return null;

  const key = `${categoryId}:${cityId}`;
  const custom = CROSS_HUB_CUSTOM_COPY[key];
  const shortCat =
    categoryId === 'oficios'
      ? 'Oficios y Servicios'
      : categoryId === 'salud'
        ? 'Salud Privada'
        : categoryId === 'gastronomia'
          ? 'Gastronomía y Eventos'
          : 'Agro e Insumos';

  const rawTitle = `${shortCat} en ${citySeo.label} | DirectorioPY`;
  const title = rawTitle.length <= 62 ? rawTitle : `${shortCat} en ${citySeo.label} | DPY`;
  const description = `Encontrá ${shortCat.toLowerCase()} en ${citySeo.label}, Paraguay. Horarios, ubicación GPS y contacto directo por WhatsApp sin intermediarios en DirectorioPY.`;

  return {
    categoryId,
    cityId,
    catSeo,
    citySeo,
    shortCat,
    title,
    description: description.slice(0, 158),
    h1: `${shortCat} en ${citySeo.label}, Paraguay`,
    intro:
      custom?.intro ||
      `Explorá comercios y profesionales de ${shortCat.toLowerCase()} en ${citySeo.label} con contacto directo por WhatsApp, ubicación en mapa GPS y horarios actualizados en DirectorioPY.`,
    localTip:
      custom?.localTip ||
      `Consultá disponibilidad, horarios y ubicación exacta en ${citySeo.label} directamente por WhatsApp antes de acercarte.`,
  };
}

export {
  getCategoryPath,
  getCategoryUrl,
  getCityPath,
  getCitySlug,
  getCityUrl,
  getCrossHubPath,
  getCrossHubUrl,
  getBusinessSlug,
  SITE_URL,
};
