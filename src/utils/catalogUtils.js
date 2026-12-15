/**
 * Utilidades para el Catálogo / Menú Digital con carrito a WhatsApp en Guaraníes (Gs.)
 */

function normalizeText(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

/**
 * Formatea un monto numérico a Guaraníes de Paraguay: ej. 38000 -> "Gs. 38.000"
 */
export function formatGuaranies(amount) {
  const num = Math.max(0, Math.round(Number(amount) || 0));
  if (num === 0) return 'Consultar';
  return `Gs. ${num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
}

/**
 * Limpia y valida una lista de ítems del catálogo (máximo 60 productos/servicios).
 */
export function sanitizeCatalogItems(rawItems) {
  if (!Array.isArray(rawItems)) return [];

  const cleaned = [];
  for (let i = 0; i < rawItems.length && cleaned.length < 60; i += 1) {
    const item = rawItems[i];
    if (!item || typeof item !== 'object') continue;
    const name = String(item.name || '').trim().slice(0, 80);
    if (name.length < 2) continue;

    const rawPrice = String(item.price ?? '').replace(/\D/g, '');
    const price = rawPrice ? Math.min(999999999, parseInt(rawPrice, 10) || 0) : 0;
    const category = String(item.category || 'Destacados').trim().slice(0, 40) || 'Destacados';
    const description = String(item.description || '').trim().slice(0, 160);
    const available = item.available !== false;
    const id = String(item.id || `item-${i + 1}`).slice(0, 40);

    cleaned.push({
      id,
      name,
      price,
      category,
      description,
      available,
    });
  }

  return cleaned;
}

/**
 * Define textos y modalidades acordes al rubro del comercio
 * (Gastronomía -> Menú + Delivery/Retiro; Servicios/Salud -> Servicios/Tarifas + En local/A domicilio).
 */
export function getCatalogModeConfig(business) {
  const cat = normalizeText(business?.category);
  const combined = normalizeText(`${business?.name || ''} ${business?.niche || ''}`);

  if (
    cat.includes('gastro') ||
    combined.includes('pizza') ||
    combined.includes('lomit') ||
    combined.includes('burger') ||
    combined.includes('hamburg') ||
    combined.includes('restaurante') ||
    combined.includes('cafe') ||
    combined.includes('panad') ||
    combined.includes('asado') ||
    combined.includes('cater')
  ) {
    return {
      sectionTitle: 'Menú y Pedidos Directos',
      actionVerb: 'Enviar pedido por WhatsApp',
      orderNoun: 'pedido',
      subtitle: 'Armá tu pedido acá y mandalo listo por WhatsApp sin comisiones.',
      deliveryOptions: [
        { id: 'Delivery', label: 'Delivery' },
        { id: 'Retiro en local', label: 'Retiro en local' },
      ],
      addressPlaceholder: 'Ej: Av. Mariscal López 1234, Barrio Villa Morra',
      notesPlaceholder: 'Ej: Sin cebolla, traer vuelto de Gs. 100.000...',
      requiresAddressFor: 'Delivery',
    };
  }

  if (
    cat.includes('salud') ||
    combined.includes('odont') ||
    combined.includes('clinic') ||
    combined.includes('consultorio') ||
    combined.includes('veterin')
  ) {
    return {
      sectionTitle: 'Servicios y Tarifas',
      actionVerb: 'Solicitar turno por WhatsApp',
      orderNoun: 'consulta',
      subtitle: 'Elegí los servicios de interés y enviá tu consulta armada por WhatsApp.',
      deliveryOptions: [
        { id: 'En consultorio / local', label: 'En consultorio / local' },
        { id: 'Atención a domicilio', label: 'A domicilio' },
      ],
      addressPlaceholder: 'Ej: Preferencia de horario (mañana / tarde) o barrio',
      notesPlaceholder: 'Ej: ¿Tienen turno disponible esta semana?',
      requiresAddressFor: 'Atención a domicilio',
    };
  }

  if (
    cat.includes('oficio') ||
    combined.includes('taller') ||
    combined.includes('plom') ||
    combined.includes('electr') ||
    combined.includes('refrig') ||
    combined.includes('aire')
  ) {
    return {
      sectionTitle: 'Servicios y Precios Referenciales',
      actionVerb: 'Pedir presupuesto por WhatsApp',
      orderNoun: 'presupuesto',
      subtitle: 'Seleccioná lo que necesitás y recibí respuesta directa por WhatsApp.',
      deliveryOptions: [
        { id: 'En local / taller', label: 'En local / taller' },
        { id: 'Visita a domicilio', label: 'Visita a domicilio' },
      ],
      addressPlaceholder: 'Ej: Barrio / ciudad y referencia de ubicación',
      notesPlaceholder: 'Ej: Marca/modelo del equipo o detalle del problema...',
      requiresAddressFor: 'Visita a domicilio',
    };
  }

  return {
    sectionTitle: 'Catálogo de Productos y Pedidos',
    actionVerb: 'Enviar pedido por WhatsApp',
    orderNoun: 'pedido',
    subtitle: 'Seleccioná productos y enviá tu pedido armado directo por WhatsApp.',
    deliveryOptions: [
      { id: 'Envío / Delivery', label: 'Envío / Delivery' },
      { id: 'Retiro en local', label: 'Retiro en local' },
    ],
    addressPlaceholder: 'Ej: Dirección o barrio de entrega',
    notesPlaceholder: 'Ej: Cantidad especial, factura con RUC...',
    requiresAddressFor: 'Envío / Delivery',
  };
}

/**
 * Plantillas de ejemplo por rubro para usar:
 *  1) Como punto de partida editable en el Editor de Catálogo del panel /admin
 *  2) En vista previa explícita de demostración (?catalogo=demo o ?muestra=1)
 * NUNCA se muestran como precios reales en la ficha pública estándar sin aprobación.
 */
export function getSampleCatalogForBusiness(business) {
  const cat = normalizeText(business?.category);
  const combined = normalizeText(`${business?.name || ''} ${business?.niche || ''}`);

  if (combined.includes('pizza') || combined.includes('pizzeria')) {
    return [
      {
        id: 'sample-1',
        name: 'Pizza Muzzarella Grande (8 porciones)',
        price: 55000,
        category: 'Pizzas',
        description: 'Salsa casera de tomate, abundante muzzarella y orégano.',
        available: true,
      },
      {
        id: 'sample-2',
        name: 'Pizza Especial de la Casa (8 porciones)',
        price: 72000,
        category: 'Pizzas',
        description: 'Muzzarella, jamón, morrón, aceitunas y huevo.',
        available: true,
      },
      {
        id: 'sample-3',
        name: 'Pizza Calabresa / Pepperoni',
        price: 68000,
        category: 'Pizzas',
        description: 'Muzzarella fundida con rodajas de calabresa artesanal.',
        available: true,
      },
      {
        id: 'sample-4',
        name: 'Gaseosa 1.5L',
        price: 15000,
        category: 'Bebidas',
        description: 'Coca-Cola, Sprite o Fanta bien fría.',
        available: true,
      },
    ];
  }

  if (combined.includes('lomit') || combined.includes('burger') || combined.includes('hamburg')) {
    return [
      {
        id: 'sample-1',
        name: 'Lomito Completo c/ Papas Fritas',
        price: 38000,
        category: 'Lomitos & Burgers',
        description: 'Carne lomito, jamón, queso, huevo, lechuga, tomate y papas.',
        available: true,
      },
      {
        id: 'sample-2',
        name: 'Hamburguesa Doble Cheddar',
        price: 35000,
        category: 'Lomitos & Burgers',
        description: 'Doble carne a la plancha, cheddar, panceta y salsa de la casa.',
        available: true,
      },
      {
        id: 'sample-3',
        name: 'Picada para 2 Personas',
        price: 75000,
        category: 'Picadas',
        description: 'Carne, pollo, chorizo, mandioca y papas fritas.',
        available: true,
      },
      {
        id: 'sample-4',
        name: 'Gaseosa 500ml',
        price: 8000,
        category: 'Bebidas',
        description: 'Sabor a elección bien fría.',
        available: true,
      },
    ];
  }

  if (combined.includes('cafe') || combined.includes('panad') || combined.includes('confiter')) {
    return [
      {
        id: 'sample-1',
        name: 'Café con Leche + 2 Medialunas',
        price: 22000,
        category: 'Desayuno & Merienda',
        description: 'Café recién molido acompañado de medialunas tibias.',
        available: true,
      },
      {
        id: 'sample-2',
        name: 'Tostado Mixto (Jamón y Queso)',
        price: 18000,
        category: 'Salados',
        description: 'Pan de miga tostado al momento.',
        available: true,
      },
      {
        id: 'sample-3',
        name: 'Porción de Torta del Día',
        price: 25000,
        category: 'Dulces',
        description: 'Consultar sabores disponibles hoy.',
        available: true,
      },
      {
        id: 'sample-4',
        name: 'Jugo Natural de Naranja (500ml)',
        price: 15000,
        category: 'Bebidas',
        description: 'Exprimido al momento.',
        available: true,
      },
    ];
  }

  if (cat.includes('gastro') || combined.includes('asado') || combined.includes('restaurante') || combined.includes('cater')) {
    return [
      {
        id: 'sample-1',
        name: 'Menú Ejecutivo del Día',
        price: 35000,
        category: 'Platos Principales',
        description: 'Plato principal + guarnición + ensalada fresca.',
        available: true,
      },
      {
        id: 'sample-2',
        name: 'Milanesa Napolitana c/ Papas',
        price: 45000,
        category: 'Platos Principales',
        description: 'Milanesa de carne cubierta con salsa, jamón y queso.',
        available: true,
      },
      {
        id: 'sample-3',
        name: 'Parrillada / Asado para 2',
        price: 95000,
        category: 'Parrilla',
        description: 'Costilla, vacío, chorizo, sopa paraguaya y mandioca.',
        available: true,
      },
      {
        id: 'sample-4',
        name: 'Gaseosa o Agua Mineral 500ml',
        price: 8000,
        category: 'Bebidas',
        description: 'Bien fría.',
        available: true,
      },
    ];
  }

  if (combined.includes('odont') || combined.includes('dent')) {
    return [
      {
        id: 'sample-1',
        name: 'Consulta y Evaluación Dental',
        price: 100000,
        category: 'Consultas',
        description: 'Diagnóstico completo y plan de tratamiento personalizado.',
        available: true,
      },
      {
        id: 'sample-2',
        name: 'Limpieza Dental + Profilaxis',
        price: 180000,
        category: 'Prevención',
        description: 'Remoción de sarro, pulido y control general.',
        available: true,
      },
      {
        id: 'sample-3',
        name: 'Blanqueamiento Dental',
        price: 450000,
        category: 'Estética',
        description: 'Sesión en consultorio con evaluación previa.',
        available: true,
      },
    ];
  }

  if (combined.includes('taller') || combined.includes('mecanic') || combined.includes('lubri') || combined.includes('automot')) {
    return [
      {
        id: 'sample-1',
        name: 'Diagnóstico Computarizado (Escáner)',
        price: 120000,
        category: 'Diagnóstico',
        description: 'Lectura de fallas electrónicas y revisión inicial.',
        available: true,
      },
      {
        id: 'sample-2',
        name: 'Servicio de Cambio de Aceite y Filtros',
        price: 250000,
        category: 'Mantenimiento',
        description: 'Mano de obra + revisión de niveles y fluidos.',
        available: true,
      },
      {
        id: 'sample-3',
        name: 'Revisión de Frenos y Tren Delantero',
        price: 150000,
        category: 'Seguridad',
        description: 'Inspección completa de pastillas, discos y suspensión.',
        available: true,
      },
    ];
  }

  if (combined.includes('refrig') || combined.includes('aire') || combined.includes('clima')) {
    return [
      {
        id: 'sample-1',
        name: 'Limpieza Preventiva de Aire Split',
        price: 150000,
        category: 'Mantenimiento',
        description: 'Desinfección, lavado de unidad interior/exterior y control de gas.',
        available: true,
      },
      {
        id: 'sample-2',
        name: 'Visita de Diagnóstico Técnico',
        price: 80000,
        category: 'Reparación',
        description: 'Revisión completa del equipo y presupuesto en el acto.',
        available: true,
      },
      {
        id: 'sample-3',
        name: 'Instalación de Split (hasta 18.000 BTU)',
        price: 380000,
        category: 'Instalación',
        description: 'Instalación profesional con garantía.',
        available: true,
      },
    ];
  }

  if (combined.includes('veterin') || combined.includes('pet') || combined.includes('mascot')) {
    return [
      {
        id: 'sample-1',
        name: 'Consulta Veterinaria General',
        price: 80000,
        category: 'Clínica',
        description: 'Evaluación clínica completa para perros y gatos.',
        available: true,
      },
      {
        id: 'sample-2',
        name: 'Baño y Peluquería Canina',
        price: 90000,
        category: 'Estética',
        description: 'Baño, secado, corte higiénico y corte de uñas.',
        available: true,
      },
      {
        id: 'sample-3',
        name: 'Vacunación Anual + Desparasitación',
        price: 110000,
        category: 'Prevención',
        description: 'Incluye libreta sanitaria actualizada.',
        available: true,
      },
    ];
  }

  if (combined.includes('plom') || combined.includes('electr') || cat.includes('oficio')) {
    return [
      {
        id: 'sample-1',
        name: 'Visita de Diagnóstico y Presupuesto',
        price: 70000,
        category: 'Servicios',
        description: 'Evaluación en domicilio en la zona.',
        available: true,
      },
      {
        id: 'sample-2',
        name: 'Mantenimiento / Reparación Estándar',
        price: 150000,
        category: 'Servicios',
        description: 'Mano de obra profesional con garantía.',
        available: true,
      },
      {
        id: 'sample-3',
        name: 'Atención de Urgencia en el Día',
        price: 220000,
        category: 'Urgencias',
        description: 'Respuesta prioritaria según disponibilidad.',
        available: true,
      },
    ];
  }

  return [
    {
      id: 'sample-1',
      name: 'Producto / Servicio Destacado 1',
      price: 50000,
      category: 'Destacados',
      description: 'Descripción breve editable con tus precios reales.',
      available: true,
    },
    {
      id: 'sample-2',
      name: 'Combo / Promoción Especial',
      price: 95000,
      category: 'Destacados',
      description: 'Ideal para consultas rápidas y pedidos por WhatsApp.',
      available: true,
    },
  ];
}

/**
 * Construye el mensaje armado listo para enviar por WhatsApp desde el carrito.
 */
export function buildWhatsAppOrderMessage({
  businessName,
  orderNoun = 'pedido',
  cartLines = [],
  deliveryMode = '',
  customerName = '',
  address = '',
  paymentMethod = '',
  notes = '',
}) {
  const lines = [
    `Hola ${businessName}! Te envío este ${orderNoun} desde tu Mini-Web en DirectorioPY:`,
    '',
  ];

  let total = 0;
  let hasConsultPrice = false;

  for (const line of cartLines) {
    const qty = Number(line.qty || 1);
    const unitPrice = Number(line.item?.price || 0);
    if (unitPrice > 0) {
      const subtotal = qty * unitPrice;
      total += subtotal;
      lines.push(`• ${qty}x ${line.item.name} — ${formatGuaranies(subtotal)}`);
    } else {
      hasConsultPrice = true;
      lines.push(`• ${qty}x ${line.item.name} (precio a confirmar)`);
    }
  }

  lines.push('');
  if (total > 0) {
    lines.push(
      `Total estimado: ${formatGuaranies(total)}${hasConsultPrice ? ' (+ ítems a confirmar)' : ''}`
    );
  }
  if (deliveryMode) lines.push(`Modalidad: ${deliveryMode}`);
  if (customerName.trim()) lines.push(`Nombre: ${customerName.trim()}`);
  if (address.trim()) lines.push(`Dirección / Referencia: ${address.trim()}`);
  if (paymentMethod) lines.push(`Forma de pago: ${paymentMethod}`);
  if (notes.trim()) lines.push(`Observación: ${notes.trim()}`);

  return lines.join('\n');
}
