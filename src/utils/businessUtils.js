/**
 * Utilidades de negocio para DirectorioPY
 * Cálculo de horarios en Paraguay, imágenes representativas y lógica de confianza
 */

const DAY_INDEX_BY_KEY = {
  dom: 0,
  domingo: 0,
  lun: 1,
  lunes: 1,
  mar: 2,
  martes: 2,
  mie: 3,
  miercoles: 3,
  jue: 4,
  jueves: 4,
  vie: 5,
  viernes: 5,
  sab: 6,
  sabado: 6,
};

const SHORT_DAY_LABELS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

// IDs de fotos stock genéricas asignadas por categoría al importar comercios.
// Se tratan como respaldo para permitir que getRepresentativeImage elija la foto del rubro real.
const GENERIC_SCRAPED_STOCK_IDS = [
  'photo-1621905251189-08b45d6a269e',
  'photo-1555939594-58d7cb561ad1',
  'photo-1606811841689-23dfddce3e95',
  'photo-1519494026892-80bbd2d6fd0d',
  'photo-1500595046743-cd271d694d30',
  'photo-1594771804886-a933bb2d609b',
  'photo-1581578731548-c64695cc6952',
  'photo-1497366216548-37526070297c',
  'photo-1544725176-7c40e5a71c5e',
];

function normalizeForMatch(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function getParaguayNow() {
  const pyTimeStr = new Intl.DateTimeFormat('es-PY', {
    timeZone: 'America/Asuncion',
    weekday: 'short',
    hour: 'numeric',
    minute: 'numeric',
    hour12: false,
  }).format(new Date());

  const [dayStrRaw, timeStrRaw] = pyTimeStr.split(', ');
  const dayKey = normalizeForMatch(dayStrRaw).replace(/[^a-z]/g, '');
  const [currH, currM] = (timeStrRaw || '12:00').split(':').map(Number);
  const currentMinutes = (currH % 24) * 60 + (currM || 0);
  const currentDay = DAY_INDEX_BY_KEY[dayKey] !== undefined ? DAY_INDEX_BY_KEY[dayKey] : new Date().getDay();

  return { currentDay, currentMinutes };
}

function parsePipeDailySchedule(workingHours) {
  if (!workingHours || typeof workingHours !== 'string' || !workingHours.includes('|')) {
    return null;
  }

  const parts = workingHours
    .split('|')
    .map((p) => p.trim())
    .filter(Boolean);

  const parsed = [];
  for (const part of parts) {
    const match = part.match(/^([A-Za-zÁÉÍÓÚáéíóúñÑ]+)\s*:\s*(.+)$/);
    if (!match) continue;
    const dayKey = normalizeForMatch(match[1]);
    const dayIndex = DAY_INDEX_BY_KEY[dayKey];
    if (dayIndex === undefined) continue;
    parsed.push({
      dayIndex,
      dayShort: SHORT_DAY_LABELS[dayIndex],
      hoursRaw: match[2].trim(),
    });
  }

  return parsed.length >= 2 ? parsed : null;
}

function matchTimeRangesInSegment(segment, currentMinutes) {
  const normalized = normalizeForMatch(segment);
  const rangeRegex = /(\d{1,2}):(\d{2})\s*(?:[-–—]|a|hasta)\s*(\d{1,2}):(\d{2})/g;
  const matches = [...normalized.matchAll(rangeRegex)];
  if (matches.length === 0) return null;

  for (const parts of matches) {
    const openMin = parseInt(parts[1], 10) * 60 + parseInt(parts[2], 10);
    const closeMin = parseInt(parts[3], 10) * 60 + parseInt(parts[4], 10);

    if (closeMin >= openMin) {
      if (currentMinutes >= openMin && currentMinutes <= closeMin) return true;
    } else {
      // Horario nocturno que cruza medianoche (ej. 18:00–02:00)
      if (currentMinutes >= openMin || currentMinutes <= closeMin) return true;
    }
  }
  return false;
}

/**
 * Devuelve la zona o barrio SOLO si aporta información distinta a la ciudad
 * (evita textos repetidos como "Lambaré (Lambaré)" o "Ciudad del Este • Ciudad del Este").
 */
export function getDistinctZone(business) {
  if (!business || typeof business.zone !== 'string') return '';
  const zone = business.zone.trim();
  if (!zone) return '';
  const normZone = normalizeForMatch(zone);
  const normCity = normalizeForMatch(business.cityName || '');
  const normCityId = normalizeForMatch(String(business.city || '').replace(/_/g, ' '));
  if (!normZone || normZone === normCity || normZone === normCityId) {
    return '';
  }
  return zone;
}

/**
 * Agrupa horarios diarios estilo Google Places ("lunes: 8:00–18:00 | ...")
 * en filas legibles y compactas (ej. "Lun a Vie: 8:00 – 18:00").
 */
export function formatWorkingHoursSchedule(workingHours) {
  const parsed = parsePipeDailySchedule(workingHours);
  if (!parsed) return null;

  let currentDay = -1;
  try {
    currentDay = getParaguayNow().currentDay;
  } catch {
    currentDay = new Date().getDay();
  }

  // Agrupar días consecutivos con el mismo horario
  const groups = [];
  for (const item of parsed) {
    const cleanHours = item.hoursRaw.replace(/\s*[-–—]\s*/g, ' – ');
    const normHours = normalizeForMatch(cleanHours);
    const isClosed = normHours.includes('cerrado');
    const prev = groups[groups.length - 1];

    if (prev && prev.normHours === normHours) {
      prev.days.push(item.dayIndex);
      prev.endShort = item.dayShort;
    } else {
      groups.push({
        days: [item.dayIndex],
        startShort: item.dayShort,
        endShort: item.dayShort,
        hoursLabel: cleanHours,
        normHours,
        isClosed,
      });
    }
  }

  return groups.map((g) => {
    let dayLabel;
    if (g.days.length === 7) {
      dayLabel = 'Todos los días';
    } else if (g.days.length >= 3) {
      dayLabel = `${g.startShort} a ${g.endShort}`;
    } else if (g.days.length === 2) {
      dayLabel = `${g.startShort} y ${g.endShort}`;
    } else {
      dayLabel = g.startShort;
    }

    return {
      dayLabel,
      hoursLabel: g.hoursLabel,
      isClosed: g.isClosed,
      isToday: g.days.includes(currentDay),
    };
  });
}

/**
 * Retorna una versión resumida en 1 línea del horario para tarjetas y descripciones SEO.
 */
export function getCompactWorkingHours(workingHours) {
  if (!workingHours || typeof workingHours !== 'string') return '';
  const trimmed = workingHours.trim();
  if (!trimmed) return '';

  const schedule = formatWorkingHoursSchedule(trimmed);
  if (!schedule) return trimmed;

  const openGroups = schedule.filter((g) => !g.isClosed);
  if (openGroups.length === 0) return 'Consultar horarios por WhatsApp';

  if (openGroups.length === 1 && openGroups[0].dayLabel === 'Todos los días') {
    const h = openGroups[0].hoursLabel;
    return /24\s*horas/i.test(h) ? 'Abierto 24 horas todos los días' : `Todos los días: ${h}`;
  }

  return openGroups
    .slice(0, 2)
    .map((g) => `${g.dayLabel}: ${g.hoursLabel}`)
    .join(' · ');
}

/**
 * Evalúa si un comercio está abierto en este momento según la hora de Paraguay (America/Asuncion)
 */
export function isOpenNow(workingHours) {
  if (!workingHours || typeof workingHours !== 'string' || !workingHours.trim()) {
    return { isOpen: true, label: 'Consultar horario', isExplicit: false };
  }

  const normalized = normalizeForMatch(workingHours);

  try {
    const { currentDay, currentMinutes } = getParaguayNow();

    // 1. Horario detallado por día (formato Google Places separado por "|")
    const parsedDays = parsePipeDailySchedule(workingHours);
    if (parsedDays) {
      const todayEntry = parsedDays.find((d) => d.dayIndex === currentDay);
      if (todayEntry) {
        const todayNorm = normalizeForMatch(todayEntry.hoursRaw);
        if (todayNorm.includes('24/7') || todayNorm.includes('24hs') || todayNorm.includes('24 horas')) {
          return { isOpen: true, label: 'Abierto 24hs', isExplicit: true };
        }
        if (todayNorm.includes('cerrado')) {
          return { isOpen: false, label: 'Cerrado hoy', isExplicit: true };
        }
        const inRange = matchTimeRangesInSegment(todayEntry.hoursRaw, currentMinutes);
        if (inRange !== null) {
          return inRange
            ? { isOpen: true, label: 'Abierto ahora', isExplicit: true }
            : { isOpen: false, label: 'Cerrado ahora', isExplicit: true };
        }
      }
    }

    // 2. Casos explícitos 24/7 o 24hs en texto libre
    if (normalized.includes('24/7') || normalized.includes('24hs') || normalized.includes('24 horas')) {
      return { isOpen: true, label: 'Abierto 24hs', isExplicit: true };
    }

    // 3. Formato resumido ("Lun a Vie: 08:00 - 18:00", "Lun a Sáb: 07:00 - 19:00")
    if (currentDay === 0 && !normalized.includes('dom') && !normalized.includes('todos')) {
      return { isOpen: false, label: 'Cerrado ahora', isExplicit: true };
    }
    if (currentDay === 6 && normalized.includes('lun a vie') && !normalized.includes('sab')) {
      return { isOpen: false, label: 'Cerrado ahora', isExplicit: true };
    }

    const inRange = matchTimeRangesInSegment(workingHours, currentMinutes);
    if (inRange !== null) {
      return inRange
        ? { isOpen: true, label: 'Abierto ahora', isExplicit: true }
        : { isOpen: false, label: 'Cerrado ahora', isExplicit: true };
    }
  } catch (e) {
    console.error('Error calculando horario en Paraguay:', e);
  }

  return { isOpen: true, label: 'Abierto hoy', isExplicit: false };
}

/**
 * Indica si una URL corresponde a una foto real subida por el comercio
 * y no a una foto stock genérica asignada por categoría.
 */
export function isGenericStockImage(url) {
  if (!url || typeof url !== 'string') return true;
  if (url.includes('via.placeholder') || url.includes('default_business')) return true;
  return GENERIC_SCRAPED_STOCK_IDS.some((id) => url.includes(id));
}

/**
 * Retorna una imagen de alta calidad contextual según categoría, rubro y nombre
 * evitando fotos genéricas mal asignadas (ej. foto de aire acondicionado en talleres mecánicos).
 */
export function getRepresentativeImage(business) {
  if (!business) return 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80';

  const userImage = business.image;
  // Si el comercio tiene foto propia real (Supabase Storage, data:image/, /images/ o URL no genérica), respetarla
  if (
    userImage &&
    typeof userImage === 'string' &&
    (userImage.startsWith('http') || userImage.startsWith('/images/') || userImage.startsWith('data:image/')) &&
    !isGenericStockImage(userImage)
  ) {
    return userImage;
  }

  const cat = normalizeForMatch(business.category);
  const nameText = normalizeForMatch(business.name);
  const nicheText = normalizeForMatch(business.niche);
  const combined = `${nameText} ${nicheText}`;

  // 1. Coincidencia específica por nombre y rubro (prioridad sobre categoría general)
  if (combined.includes('odont') || combined.includes('dent') || combined.includes('diente') || combined.includes('smile')) {
    return 'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&w=800&q=80';
  }
  if (combined.includes('farma') || combined.includes('botica')) {
    return 'https://images.unsplash.com/photo-1586015555751-63bb77f4322a?auto=format&fit=crop&w=800&q=80';
  }
  if (
    combined.includes('medic') ||
    combined.includes('consultorio') ||
    combined.includes('sanatorio') ||
    combined.includes('hospital') ||
    combined.includes('laboratorio') ||
    (combined.includes('clinic') && !combined.includes('veterin'))
  ) {
    return 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=800&q=80';
  }
  if (
    combined.includes('taller') ||
    combined.includes('mecanic') ||
    combined.includes('automot') ||
    combined.includes('lubri') ||
    combined.includes('motor') ||
    combined.includes('inyeccion') ||
    combined.includes('freno') ||
    combined.includes('gomeria') ||
    combined.includes('garage')
  ) {
    return 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=800&q=80';
  }
  if (combined.includes('ferreter') || combined.includes('materiales') || combined.includes('bulon') || combined.includes('ferrex') || combined.includes('ferremas')) {
    return 'https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=800&q=80';
  }
  if (combined.includes('barber') || combined.includes('peluquer')) {
    return 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=800&q=80';
  }
  if (combined.includes('plom') || combined.includes('hidr') || combined.includes('cano') || combined.includes('grifo') || combined.includes('destape')) {
    return 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=800&q=80';
  }
  if (combined.includes('refrig') || combined.includes('aire') || combined.includes('split') || combined.includes('clima')) {
    return 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=800&q=80';
  }
  if (combined.includes('electr') || combined.includes('cable') || combined.includes('luz')) {
    return 'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=800&q=80';
  }
  if (combined.includes('pint') || combined.includes('albanil') || combined.includes('construc')) {
    return 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=800&q=80';
  }
  if (combined.includes('informatic') || combined.includes('programac') || combined.includes('comput') || combined.includes('software')) {
    return 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80';
  }
  if (combined.includes('pizza') || combined.includes('pizzeria') || combined.includes('pasta') || combined.includes('italia')) {
    return 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80';
  }
  if (combined.includes('burger') || combined.includes('hamburg') || combined.includes('lomit')) {
    return 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80';
  }
  if (nameText.includes('cafe') || nameText.includes('panad') || nameText.includes('confiter') || nicheText.includes('panader')) {
    return 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=800&q=80';
  }
  if (combined.includes('asado') || combined.includes('parrill') || combined.includes('cater') || combined.includes('carne') || combined.includes('rodeio') || combined.includes('churras')) {
    return 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80';
  }
  if (combined.includes('restaurante') || combined.includes('resto') || combined.includes('bar ') || nameText.endsWith('bar')) {
    return 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80';
  }
  if (combined.includes('maquin') || combined.includes('tractor')) {
    return 'https://images.unsplash.com/photo-1530267981375-f0de937f5f13?auto=format&fit=crop&w=800&q=80';
  }
  if (combined.includes('insumos') || combined.includes('nutricion animal') || combined.includes('semill') || combined.includes('pastur') || combined.includes('fertil')) {
    return '/images/insumos-nutricion-animal.jpg';
  }
  // Veterinarias urbanas / mascotas vs agro ganadero
  if (
    (combined.includes('veterin') || combined.includes('pet') || combined.includes('mascot') || combined.includes('dog') || combined.includes('patas') || combined.includes('cane') || combined.includes('fauna')) &&
    !combined.includes('campo') &&
    !combined.includes('rural') &&
    !combined.includes('ganad') &&
    !combined.includes('granja')
  ) {
    return 'https://images.unsplash.com/photo-1628009368231-7bb7cfcb0def?auto=format&fit=crop&w=800&q=80';
  }
  if (combined.includes('sanidad animal') || combined.includes('veterin') || combined.includes('granja')) {
    return 'https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&w=800&q=80';
  }

  // 2. Respaldo por categoría general
  if (cat.includes('salud') || cat.includes('medic')) {
    return 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=800&q=80';
  }
  if (cat.includes('gastro') || cat.includes('comida') || cat.includes('restaurante')) {
    return 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80';
  }
  if (cat.includes('agro') || cat.includes('ganad') || cat.includes('campo')) {
    return 'https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&w=800&q=80';
  }
  if (cat.includes('oficio') || cat.includes('servicio')) {
    return 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=800&q=80';
  }

  return 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80';
}

/**
 * Retorna datos formateados de reputación real
 * Si tiene 0 reseñas, no muestra 5 estrellas artificiales
 */
export function formatRating(business) {
  const reviewsCount = Number(business?.reviewCount || business?.reviews || 0);
  const rawRating = Number(business?.rating || 0);

  if (reviewsCount <= 0 || rawRating <= 0) {
    return {
      hasReviews: false,
      rating: null,
      reviewsCount: 0,
      label: 'Sin calificaciones aún',
      badgeText: 'Nuevo en DirectorioPY'
    };
  }

  return {
    hasReviews: true,
    rating: rawRating.toFixed(1),
    reviewsCount,
    label: `${rawRating.toFixed(1)} (${reviewsCount} ${reviewsCount === 1 ? 'reseña' : 'reseñas'})`,
    badgeText: `${rawRating.toFixed(1)} ★`
  };
}

/**
 * Calcula calificación únicamente a partir de reseñas reales registradas en DirectorioPY
 * (sin utilizar calificaciones importadas de Google Places).
 */
export function formatLocalReviewsRating(reviews = []) {
  if (!Array.isArray(reviews) || reviews.length === 0) {
    return {
      hasReviews: false,
      rating: null,
      reviewsCount: 0,
      label: 'Sin reseñas aún',
      badgeText: 'Nuevo en DirectorioPY'
    };
  }

  const validRatings = reviews
    .map((r) => Number(r?.rating || 0))
    .filter((r) => r > 0);

  if (validRatings.length === 0) {
    return {
      hasReviews: false,
      rating: null,
      reviewsCount: 0,
      label: 'Sin reseñas aún',
      badgeText: 'Nuevo en DirectorioPY'
    };
  }

  const avg = validRatings.reduce((acc, val) => acc + val, 0) / validRatings.length;

  return {
    hasReviews: true,
    rating: avg.toFixed(1),
    reviewsCount: validRatings.length,
    label: `${avg.toFixed(1)} (${validRatings.length} ${validRatings.length === 1 ? 'reseña' : 'reseñas'})`,
    badgeText: `${avg.toFixed(1)} ★`
  };
}

/**
 * Retorna información y badges de confianza para el comercio
 */
export function getTrustStatus(business) {
  const isPremium = (business?.plan === 'premium') && Boolean(business?.isVerified);
  const isPro = (business?.plan === 'pro') && Boolean(business?.isVerified);
  const isVerified = Boolean(business?.isVerified) || isPremium || isPro;

  if (isPremium) {
    return {
      type: 'destacado',
      badgeLabel: 'DESTACADO VIP',
      shortLabel: 'Destacado',
      badgeClass: 'bg-amber-400 text-slate-950 font-black',
      borderClass: 'border-amber-400/40 hover:border-amber-300',
      description: 'Comercio con máxima recomendación y atención prioritaria'
    };
  }

  if (isVerified) {
    return {
      type: 'verificado',
      badgeLabel: 'COMERCIO VERIFICADO',
      shortLabel: 'Verificado',
      badgeClass: 'bg-emerald-950/90 text-emerald-400 border border-emerald-500/40 font-bold',
      borderClass: 'border-emerald-500/30 hover:border-emerald-400/60',
      description: 'Datos, identidad y WhatsApp confirmados oficialmente por DirectorioPY'
    };
  }

  return {
    type: 'comunitario',
    badgeLabel: 'FICHA LOCAL PENDIENTE DE VALIDACIÓN',
    shortLabel: 'Ficha Local',
    badgeClass: 'bg-slate-800/90 text-slate-300 border border-slate-700 font-medium',
    borderClass: 'border-[#27354D] hover:border-slate-500',
    description: 'Información pública del comercio. ¿Sos el dueño? Reclamala gratis para actualizar tus datos.'
  };
}

/**
 * Determina si el comercio tiene un plan de pago (Pro o Premium).
 * Los comercios con plan de pago tienen el botón de WhatsApp "prendido" (destacado/vibrante),
 * mientras que los de plan gratuito lo tienen "apagado" (atenuado/discreto pero funcional).
 */
export function isPaidPlan(business) {
  if (!business) return false;
  const plan = (business.plan || '').toLowerCase();
  return plan === 'pro' || plan === 'premium' || plan === 'pro_trimestral';
}

export const canUseWhatsApp = isPaidPlan;

/**
 * Grupos de sinónimos y variantes léxicas para que el buscador encuentre
 * "Pizzería" al buscar "pizza", "Hamburguesería" al buscar "hamburguesa" o "burger", etc.
 */
const SEARCH_SYNONYM_GROUPS = [
  ['pizza', 'pizzas', 'pizzeria', 'pizzerias', 'pizz'],
  ['hamburguesa', 'hamburguesas', 'hamburgueseria', 'hamburgueserias', 'burger', 'burgers', 'burguer', 'burguers'],
  ['lomito', 'lomitos', 'lomiteria', 'lomiterias'],
  ['empanada', 'empanadas', 'empanaderia', 'rotiseria'],
  ['cafe', 'cafes', 'cafeteria', 'cafeterias'],
  ['pan', 'panaderia', 'panaderias', 'confiteria'],
  ['helado', 'helados', 'heladeria', 'heladerias'],
  ['asado', 'parrilla', 'parrillada', 'churrasco', 'churrasqueria'],
  ['dentista', 'dentistas', 'odontologo', 'odontologa', 'odontologia', 'dental'],
  ['plomero', 'plomeros', 'plomeria', 'fontanero'],
  ['electricista', 'electricistas', 'electricidad', 'electromecanica'],
  ['mecanico', 'mecanicos', 'mecanica', 'taller'],
  ['barbero', 'barberos', 'barberia', 'barberias'],
  ['peluquero', 'peluquera', 'peluqueria', 'peluquerias'],
  ['veterinario', 'veterinaria', 'veterinarias', 'mascota', 'mascotas', 'pet'],
  ['farmacia', 'farmacias', 'botica', 'remedio', 'remedios'],
  ['aire', 'split', 'refrigeracion', 'climatizacion'],
  ['cde', 'ciudad del este'],
];

function expandSearchToken(token) {
  const expanded = new Set([token]);
  for (const group of SEARCH_SYNONYM_GROUPS) {
    if (group.some((term) => term === token || (token.length >= 4 && term.startsWith(token)))) {
      for (const term of group) {
        expanded.add(term);
      }
    }
  }
  return Array.from(expanded);
}

/**
 * Evalúa si un comercio coincide con una búsqueda de usuario, ignorando tildes,
 * soportando múltiples palabras y sinónimos comunes (ej. pizza <-> pizzería, hamburguesa <-> hamburguesería).
 */
export function matchesBusinessSearch(business, rawQuery) {
  const normalizedQuery = normalizeForMatch(rawQuery);
  if (!normalizedQuery) return true;

  const haystack = normalizeForMatch(
    [
      business?.name,
      business?.niche,
      business?.categoryLabel,
      business?.description,
      business?.cityName,
      business?.zone,
      Array.isArray(business?.tags) ? business.tags.join(' ') : '',
    ]
      .filter(Boolean)
      .join(' ')
  );

  if (haystack.includes(normalizedQuery)) return true;

  const tokens = normalizedQuery.split(/\s+/).filter(Boolean);
  return tokens.every((token) => {
    const variants = expandSearchToken(token);
    return variants.some((variant) => haystack.includes(variant));
  });
}


