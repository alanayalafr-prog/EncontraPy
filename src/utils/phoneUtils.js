export const formatWhatsAppNumber = (number) => {
  if (!number) return '';
  // Remove all non-numeric characters
  let cleaned = number.toString().replace(/\D/g, '');
  if (!cleaned) return '';

  // If it starts with 0 (e.g. 0981123456), replace 0 with 595
  if (cleaned.startsWith('0')) {
    cleaned = '595' + cleaned.substring(1);
  } else if (!cleaned.startsWith('595')) {
    // If it doesn't start with 595 or 0, prepend 595
    cleaned = '595' + cleaned;
  }

  return cleaned;
};

const PLACEHOLDER_PHONES = new Set([
  '595981123456',
  '595981100200',
  '595981000000',
  '595981111111',
  '595981222333',
  '595971223344',
]);

/**
 * Verifica si el número corresponde a un celular móvil real de Paraguay (096x, 097x, 098x, 099x)
 * apto para WhatsApp, descartando líneas fijas (021, 061, 071, etc.) y placeholders.
 */
export const isParaguayMobileWhatsApp = (number) => {
  const formatted = formatWhatsAppNumber(number);
  if (!formatted) return false;
  if (!/^5959[6-9]\d{7}$/.test(formatted)) return false;
  if (PLACEHOLDER_PHONES.has(formatted)) return false;
  // Descartar secuencias obviamente falsas tipo 595981111111
  const subscriber = formatted.slice(5);
  if (/^(\d)\1{6}$/.test(subscriber)) return false;
  return true;
};

const CHAIN_OR_INSTITUTION_RE =
  /\b(s\.?\s*a\.?|s\.?\s*a\.?\s*e\.?\s*c\.?\s*a\.?|sucursal|suc\.|shopping|sanatorio|hospital|bautista|punto\s*farma|farmacenter|catedral|lincoln|ferrex|caf[eé]\s*martinez|el\s*bolsi|lido\s*bar|odontos|laboratorio\s+(d[ií]az|meyer)|todo\s*hogar|agroshopping|agrofield|agrof[eé]rtil|ace|provindus|ferremas)\b/i;

/**
 * Detecta cadenas, sucursales grandes o instituciones corporativas con baja probabilidad
 * de compra por WhatsApp frío frente a PyMEs atendidas por sus dueños.
 */
export const isLikelyChainOrLargeEntity = (business) => {
  const name = String(business?.name || '').trim();
  if (!name) return false;
  return CHAIN_OR_INSTITUTION_RE.test(name);
};

export const getCleanBusinessName = (name) => {
  if (!name) return 'su negocio';
  return name.trim().replace(/[.,;:\-]+$/, '').trim();
};

export const getBusinessWhatsAppMessage = (business) => {
  if (!business) return '';

  const rawMsg = (business.whatsappDefaultMessage || '').trim();
  // Si tiene un mensaje personalizado que NO sea el texto legado de prospección/auditoría
  if (
    rawMsg &&
    !rawMsg.toLowerCase().includes('conversar sobre su perfil') &&
    !rawMsg.toLowerCase().includes('sobre su perfil')
  ) {
    return rawMsg;
  }

  const cleanName = getCleanBusinessName(business.name);
  const cat = (business.category || business.categoryId || '').toLowerCase();

  switch (cat) {
    case 'gastronomia':
      return `Hola ${cleanName}, los encontré en DirectorioPY y quisiera consultar su menú o hacer un pedido.`;
    case 'salud':
      return `Hola ${cleanName}, los encontré en DirectorioPY y quisiera consultar sobre turnos y atención.`;
    case 'oficios':
      return `Hola ${cleanName}, los encontré en DirectorioPY y quisiera consultar por un presupuesto o servicio.`;
    case 'agro':
      return `Hola ${cleanName}, los encontré en DirectorioPY y quisiera consultar sobre disponibilidad y cotizaciones.`;
    default:
      return `Hola ${cleanName}, los encontré en DirectorioPY y me gustaría hacerles una consulta.`;
  }
};
