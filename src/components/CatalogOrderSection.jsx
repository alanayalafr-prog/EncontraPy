'use client';

import React, { useMemo, useState } from 'react';
import { WhatsAppIcon, SparklesIcon, CheckIcon } from './Icons';
import {
  formatGuaranies,
  sanitizeCatalogItems,
  getCatalogModeConfig,
  getSampleCatalogForBusiness,
  buildWhatsAppOrderMessage,
} from '../utils/catalogUtils';
import { trackWhatsAppClick } from '../utils/analyticsUtils';

const PAYMENT_METHODS = ['Efectivo', 'Transferencia SIPAP', 'Tarjeta / POS'];

export default function CatalogOrderSection({
  business,
  displayName,
  waNumber,
  isCatalogDemo = false,
  onRequestActivateCatalog,
}) {
  const realItems = useMemo(
    () => sanitizeCatalogItems(business?.catalog).filter((item) => item.available !== false),
    [business?.catalog]
  );

  const isDemoMode = realItems.length === 0 && Boolean(isCatalogDemo);
  const items = useMemo(
    () => (realItems.length > 0 ? realItems : isDemoMode ? getSampleCatalogForBusiness(business) : []),
    [realItems, isDemoMode, business]
  );

  const modeConfig = useMemo(() => getCatalogModeConfig(business), [business]);

  const categories = useMemo(() => {
    const seen = [];
    for (const item of items) {
      const cat = item.category || 'Destacados';
      if (!seen.includes(cat)) seen.push(cat);
    }
    return seen;
  }, [items]);

  const [activeCategory, setActiveCategory] = useState('Todas');
  // Si hay varias categorías y muchos ítems, arrancan contraídas para que la página no sea eterna al cargar
  const [expandedCategories, setExpandedCategories] = useState(() => {
    if (categories.length <= 1 || items.length <= 10) {
      return Object.fromEntries(categories.map((cat) => [cat, true]));
    }
    return {};
  });
  const [quantities, setQuantities] = useState({});
  const [deliveryMode, setDeliveryMode] = useState(modeConfig.deliveryOptions[0]?.id || 'Delivery');
  const [paymentMethod, setPaymentMethod] = useState('Transferencia SIPAP');
  const [customerName, setCustomerName] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [showCheckout, setShowCheckout] = useState(false);

  if (items.length === 0) return null;

  const isCategoryExpanded = (catName) => {
    if (categories.length <= 1 || activeCategory !== 'Todas') return true;
    return Boolean(expandedCategories[catName]);
  };

  const toggleCategory = (catName) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [catName]: !prev[catName],
    }));
  };

  const allExpanded =
    categories.length > 0 && categories.every((cat) => Boolean(expandedCategories[cat]));

  const toggleAllCategories = () => {
    if (allExpanded) {
      setExpandedCategories({});
    } else {
      setExpandedCategories(Object.fromEntries(categories.map((cat) => [cat, true])));
    }
  };

  const handleSelectCategoryTab = (cat) => {
    setActiveCategory(cat);
    if (cat !== 'Todas') {
      setExpandedCategories((prev) => ({ ...prev, [cat]: true }));
    }
  };

  const visibleItems =
    activeCategory === 'Todas'
      ? items
      : items.filter((item) => (item.category || 'Destacados') === activeCategory);

  const cartLines = items
    .filter((item) => (quantities[item.id] || 0) > 0)
    .map((item) => ({ item, qty: quantities[item.id] }));

  const totalCount = cartLines.reduce((acc, line) => acc + line.qty, 0);
  const totalAmount = cartLines.reduce(
    (acc, line) => acc + line.qty * (Number(line.item.price) || 0),
    0
  );

  const updateQty = (itemId, delta) => {
    setQuantities((prev) => {
      const next = Math.max(0, Math.min(30, (prev[itemId] || 0) + delta));
      if (next === 0) {
        const copy = { ...prev };
        delete copy[itemId];
        return copy;
      }
      return { ...prev, [itemId]: next };
    });
  };

  const clearCart = () => {
    setQuantities({});
    setShowCheckout(false);
  };

  const handleSendOrder = () => {
    if (!waNumber || cartLines.length === 0) return;

    const text = buildWhatsAppOrderMessage({
      businessName: displayName,
      orderNoun: modeConfig.orderNoun,
      cartLines,
      deliveryMode,
      customerName,
      address,
      paymentMethod,
      notes,
    });

    trackWhatsAppClick(business.id);
    window.open(
      `https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  return (
    <section
      id="catalogo-pedidos"
      className="p-4 rounded-2xl bg-[#151F32] border border-[#27354D] space-y-3.5"
    >
      {/* Cabecera */}
      <div className="space-y-2">
        <div className="space-y-0.5">
          <h2 className="text-[11px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
            <SparklesIcon className="w-4 h-4" />
            <span>{modeConfig.sectionTitle}</span>
          </h2>
          <p className="text-xs text-slate-300 leading-snug">{modeConfig.subtitle}</p>
        </div>

        {/* Mini tutorial rápido de pasos */}
        <div className="flex flex-wrap items-center gap-1.5 px-2.5 py-2 rounded-xl bg-[#0B1120]/90 border border-[#27354D]/80 text-[11px] text-slate-300">
          {categories.some((c) => /tamañ|borde/i.test(c)) ? (
            <>
              <span className="font-bold text-amber-300">Cómo pedir:</span>
              <span>1. Elegí sabor</span>
              <span className="text-slate-500">→</span>
              <span>2. Sumá tamaño</span>
              <span className="text-slate-500">→</span>
              <span>3. Borde relleno (opcional)</span>
            </>
          ) : (
            <>
              <span className="font-bold text-amber-300">Cómo pedir:</span>
              <span>1. Tocá + Agregar</span>
              <span className="text-slate-500">→</span>
              <span>2. Revisá tu {modeConfig.orderNoun}</span>
              <span className="text-slate-500">→</span>
              <span>3. Enviá por WhatsApp</span>
            </>
          )}
        </div>
      </div>

      {/* Aviso transparente SOLO en modo demo (?catalogo=demo o ?muestra=1) */}
      {isDemoMode && (
        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-400/40 text-amber-200 text-[11px] space-y-2">
          <p className="leading-relaxed">
            <strong>Ejemplo interactivo de muestra:</strong> probá sumar productos al carrito para
            ver cómo te llegan los pedidos ordenados a tu WhatsApp. Si activás esta función,
            cargamos tus productos y precios reales en Guaraníes.
          </p>
          {onRequestActivateCatalog && (
            <button
              type="button"
              onClick={onRequestActivateCatalog}
              className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-[11px] cursor-pointer transition-colors"
            >
              Quiero cargar mi menú / catálogo real →
            </button>
          )}
        </div>
      )}

      {/* Pestañas por categoría */}
      {categories.length > 1 && (
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {['Todas', ...categories].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => handleSelectCategoryTab(cat)}
                className={`px-3 py-1 rounded-full text-[11px] font-bold whitespace-nowrap transition-colors cursor-pointer border ${
                  activeCategory === cat
                    ? 'bg-blue-600 text-white border-blue-500'
                    : 'bg-[#0B1120] text-slate-300 border-[#27354D] hover:border-slate-500'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {activeCategory === 'Todas' && (
            <div className="flex items-center justify-between text-[11px] text-slate-400 px-0.5">
              <span>Tocá una sección para ver las opciones</span>
              <button
                type="button"
                onClick={toggleAllCategories}
                className="font-bold text-blue-300 hover:text-blue-200 transition-colors cursor-pointer"
              >
                {allExpanded ? 'Contraer todo' : 'Desplegar todo'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Lista de productos / servicios agrupada por categoría desplegable */}
      <div className="space-y-2.5">
        {(activeCategory === 'Todas' ? categories : [activeCategory]).map((catName) => {
          const groupItems = visibleItems.filter(
            (item) => (item.category || 'Destacados') === catName
          );
          if (groupItems.length === 0) return null;

          const isExpanded = isCategoryExpanded(catName);
          const groupSelectedCount = groupItems.reduce(
            (acc, item) => acc + (quantities[item.id] || 0),
            0
          );
          const isAccordion = categories.length > 1 && activeCategory === 'Todas';

          return (
            <div
              key={catName}
              className={
                isAccordion
                  ? 'rounded-xl bg-[#0B1120]/70 border border-[#27354D]/90 overflow-hidden'
                  : 'space-y-2'
              }
            >
              {isAccordion ? (
                <button
                  type="button"
                  onClick={() => toggleCategory(catName)}
                  aria-expanded={isExpanded}
                  className="w-full flex items-center justify-between gap-2 px-3.5 py-3 text-left hover:bg-[#1A263C]/70 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <h3 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-amber-300 truncate">
                      {catName}
                    </h3>
                    <span className="text-[10px] font-semibold text-slate-400 shrink-0">
                      ({groupItems.length} {groupItems.length === 1 ? 'opción' : 'opciones'})
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {groupSelectedCount > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[10px] font-extrabold">
                        {groupSelectedCount} {groupSelectedCount === 1 ? 'elegido' : 'elegidos'}
                      </span>
                    )}
                    <svg
                      className={`w-4 h-4 text-slate-300 transition-transform duration-200 ${
                        isExpanded ? 'rotate-180 text-amber-300' : ''
                      }`}
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path
                        fillRule="evenodd"
                        d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                </button>
              ) : (
                categories.length > 1 && (
                  <div className="flex items-center justify-between gap-2 pt-1 pb-1 border-b border-[#27354D]/80">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                      {catName}
                    </h3>
                    <span className="text-[10px] font-semibold text-slate-400">
                      {groupItems.length} {groupItems.length === 1 ? 'opción' : 'opciones'}
                    </span>
                  </div>
                )
              )}

              {isExpanded && (
                <div
                  className={
                    isAccordion
                      ? 'space-y-2 px-2.5 pb-2.5 pt-1 border-t border-[#27354D]/70'
                      : 'space-y-2'
                  }
                >
                  {groupItems.map((item) => {
                    const qty = quantities[item.id] || 0;
                    return (
                      <div
                        key={item.id}
                        className={`p-3 rounded-xl border transition-colors flex items-center justify-between gap-3 ${
                          qty > 0
                            ? 'bg-emerald-950/25 border-emerald-500/45'
                            : 'bg-[#0B1120] border-[#27354D]/80'
                        }`}
                      >
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <h4 className="text-xs sm:text-sm font-bold text-white leading-snug">
                              {item.name}
                            </h4>
                          </div>
                          {item.description && (
                            <p className="text-[11px] text-slate-400 leading-snug line-clamp-2">
                              {item.description}
                            </p>
                          )}
                          <p className="text-xs font-extrabold text-amber-400 pt-0.5">
                            {formatGuaranies(item.price)}
                          </p>
                        </div>

                        {/* Controles de cantidad */}
                        <div className="shrink-0">
                          {qty === 0 ? (
                            <button
                              type="button"
                              onClick={() => updateQty(item.id, 1)}
                              className="px-3 py-1.5 rounded-xl bg-blue-600/20 hover:bg-blue-600/35 border border-blue-500/40 text-blue-200 text-xs font-bold cursor-pointer transition-colors"
                            >
                              + Agregar
                            </button>
                          ) : (
                            <div className="inline-flex items-center gap-1.5 bg-[#151F32] border border-emerald-500/50 rounded-xl p-1">
                              <button
                                type="button"
                                onClick={() => updateQty(item.id, -1)}
                                aria-label={`Quitar ${item.name}`}
                                className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-black text-sm flex items-center justify-center cursor-pointer"
                              >
                                −
                              </button>
                              <span className="min-w-[20px] text-center text-xs font-black text-emerald-300">
                                {qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQty(item.id, 1)}
                                aria-label={`Sumar ${item.name}`}
                                className="w-7 h-7 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm flex items-center justify-center cursor-pointer"
                              >
                                +
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Resumen interactivo del carrito */}
      {totalCount > 0 && (
        <div className="p-3.5 rounded-2xl bg-[#0B1120] border border-emerald-500/45 space-y-3 animate-fadeIn">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                Tu {modeConfig.orderNoun} ({totalCount} {totalCount === 1 ? 'ítem' : 'ítems'})
              </p>
              <p className="text-base font-black text-white">
                {totalAmount > 0 ? formatGuaranies(totalAmount) : 'A confirmar por WhatsApp'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowCheckout((prev) => !prev)}
                className="text-[11px] font-bold text-blue-300 hover:text-blue-200 underline cursor-pointer"
              >
                {showCheckout ? 'Ocultar datos' : '+ Agregar dirección / pago'}
              </button>
              <button
                type="button"
                onClick={clearCart}
                className="text-[11px] text-slate-400 hover:text-rose-300 cursor-pointer"
              >
                Vaciar
              </button>
            </div>
          </div>

          {/* Lista compacta de ítems seleccionados */}
          <ul className="space-y-1 text-xs text-slate-300 border-t border-[#27354D]/70 pt-2">
            {cartLines.map(({ item, qty }) => (
              <li key={item.id} className="flex items-center justify-between gap-2">
                <span className="truncate">
                  <strong className="text-emerald-300">{qty}x</strong> {item.name}
                </span>
                <span className="text-slate-200 font-semibold shrink-0">
                  {item.price > 0 ? formatGuaranies(qty * item.price) : 'Consultar'}
                </span>
              </li>
            ))}
          </ul>

          {/* Datos opcionales de entrega y pago */}
          {showCheckout && (
            <div className="space-y-2.5 pt-2 border-t border-[#27354D]/70">
              <div className="grid grid-cols-2 gap-1.5">
                {modeConfig.deliveryOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDeliveryMode(opt.id)}
                    className={`py-2 px-2.5 rounded-xl text-[11px] font-bold border transition-colors cursor-pointer flex items-center justify-center gap-1 ${
                      deliveryMode === opt.id
                        ? 'bg-emerald-600/25 border-emerald-500 text-emerald-200'
                        : 'bg-[#151F32] border-[#27354D] text-slate-300'
                    }`}
                  >
                    {deliveryMode === opt.id && <CheckIcon className="w-3.5 h-3.5" />}
                    <span>{opt.label}</span>
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {PAYMENT_METHODS.map((pm) => (
                  <button
                    key={pm}
                    type="button"
                    onClick={() => setPaymentMethod(pm)}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border cursor-pointer transition-colors ${
                      paymentMethod === pm
                        ? 'bg-amber-400/20 border-amber-400 text-amber-300'
                        : 'bg-[#151F32] border-[#27354D] text-slate-300'
                    }`}
                  >
                    {pm}
                  </button>
                ))}
              </div>

              <input
                type="text"
                placeholder="Tu nombre (opcional)"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#151F32] border border-[#27354D] text-xs text-white focus:border-blue-500 outline-none"
              />
              <input
                type="text"
                placeholder={modeConfig.addressPlaceholder}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#151F32] border border-[#27354D] text-xs text-white focus:border-blue-500 outline-none"
              />
              <input
                type="text"
                placeholder={modeConfig.notesPlaceholder}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#151F32] border border-[#27354D] text-xs text-white focus:border-blue-500 outline-none"
              />
            </div>
          )}

          {waNumber ? (
            <button
              type="button"
              onClick={handleSendOrder}
              className="btn-whatsapp-official w-full py-3.5 px-4 text-sm font-extrabold rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 cursor-pointer"
            >
              <WhatsAppIcon className="w-5 h-5 shrink-0" />
              <span>
                {modeConfig.actionVerb}
                {totalAmount > 0 ? ` · ${formatGuaranies(totalAmount)}` : ''}
              </span>
            </button>
          ) : (
            <p className="text-xs text-amber-300 text-center">
              Este comercio aún no tiene un número de WhatsApp configurado para recibir pedidos.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
