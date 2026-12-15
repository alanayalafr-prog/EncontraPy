'use client';

import React, { useState, useEffect } from 'react';
import { XIcon, SparklesIcon, CopyIcon, CheckIcon, GlobeIcon } from './Icons';
import {
  sanitizeCatalogItems,
  getSampleCatalogForBusiness,
  formatGuaranies,
} from '../utils/catalogUtils';
import { getHumanBusinessName, getMiniWebPath, getMiniWebUrl } from '../utils/slugUtils';

function createBlankItem(index) {
  return {
    id: `item-${Date.now()}-${index}`,
    name: '',
    price: '',
    category: 'Destacados',
    description: '',
    available: true,
  };
}

export default function AdminCatalogModal({
  business,
  onClose,
  onSaveCatalog,
  saving = false,
}) {
  const [items, setItems] = useState([]);
  const [copiedDemo, setCopiedDemo] = useState(false);

  useEffect(() => {
    if (!business) return;
    const existing = sanitizeCatalogItems(business.catalog);
    if (existing.length > 0) {
      setItems(
        existing.map((it) => ({
          ...it,
          price: it.price > 0 ? String(it.price) : '',
        }))
      );
    } else {
      setItems([createBlankItem(1)]);
    }
  }, [business]);

  if (!business) return null;

  const displayName = getHumanBusinessName(business.name);
  const demoUrl = `${getMiniWebUrl(business)}?catalogo=demo`;
  const demoPath = `${getMiniWebPath(business)}?catalogo=demo`;

  const updateField = (index, field, value) => {
    setItems((prev) =>
      prev.map((row, idx) => (idx === index ? { ...row, [field]: value } : row))
    );
  };

  const handleLoadStarter = () => {
    const starter = getSampleCatalogForBusiness(business);
    setItems(
      starter.map((it, idx) => ({
        ...it,
        id: `item-${Date.now()}-${idx}`,
        price: it.price > 0 ? String(it.price) : '',
      }))
    );
  };

  const handleAddRow = () => {
    setItems((prev) => [...prev, createBlankItem(prev.length + 1)]);
  };

  const handleRemoveRow = (index) => {
    setItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleCopyDemoLink = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(demoUrl);
      setCopiedDemo(true);
      setTimeout(() => setCopiedDemo(false), 2000);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleaned = sanitizeCatalogItems(items);
    await onSaveCatalog(business, cleaned);
  };

  const validCount = sanitizeCatalogItems(items).length;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-3xl bg-[#0B1120] border border-[#27354D] p-5 sm:p-6 space-y-4 shadow-2xl relative max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar editor de catálogo"
          className="absolute top-4 right-4 p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer"
        >
          <XIcon className="w-4 h-4" />
        </button>

        <div className="space-y-1 pr-8">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-400">
            <SparklesIcon className="w-3.5 h-3.5" />
            <span>Editor de Menú / Catálogo con Pedidos WhatsApp</span>
          </div>
          <h3 className="text-lg sm:text-xl font-black text-white leading-tight">{displayName}</h3>
          <p className="text-xs text-slate-400">
            Cargá los productos o servicios reales en Guaraníes para activar el carrito directo a WhatsApp en su Mini-Web.
          </p>
        </div>

        {/* Barra rápida: Plantilla + Demo interactivo */}
        <div className="flex flex-wrap items-center gap-2 p-3 rounded-2xl bg-[#151F32] border border-[#27354D]">
          <button
            type="button"
            onClick={handleLoadStarter}
            className="px-3 py-1.5 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/40 text-amber-300 text-xs font-bold cursor-pointer"
          >
            ✨ Cargar plantilla del rubro
          </button>

          <a
            href={demoPath}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 rounded-xl bg-blue-600/20 hover:bg-blue-600/35 border border-blue-500/40 text-blue-200 text-xs font-bold flex items-center gap-1.5"
          >
            <GlobeIcon className="w-3.5 h-3.5" />
            <span>Ver demo (?catalogo=demo)</span>
          </a>

          <button
            type="button"
            onClick={handleCopyDemoLink}
            className="px-3 py-1.5 rounded-xl bg-[#0B1120] hover:bg-slate-800 border border-[#27354D] text-slate-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            {copiedDemo ? (
              <>
                <CheckIcon className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-300">¡Link demo copiado!</span>
              </>
            ) : (
              <>
                <CopyIcon className="w-3.5 h-3.5 text-amber-400" />
                <span>Copiar link demo</span>
              </>
            )}
          </button>
        </div>

        {/* Formulario de ítems */}
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="space-y-2.5">
            {items.map((row, idx) => (
              <div
                key={row.id || idx}
                className="p-3 rounded-2xl bg-[#151F32] border border-[#27354D] space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-slate-400">
                    Ítem #{idx + 1}
                    {Number(String(row.price).replace(/\D/g, '')) > 0
                      ? ` · ${formatGuaranies(String(row.price).replace(/\D/g, ''))}`
                      : ''}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveRow(idx)}
                    className="text-[11px] text-rose-400 hover:text-rose-300 font-semibold cursor-pointer"
                  >
                    Quitar
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                  <input
                    type="text"
                    placeholder="Nombre del producto o servicio (ej. Lomito Completo)"
                    value={row.name}
                    onChange={(e) => updateField(idx, 'name', e.target.value)}
                    className="sm:col-span-6 px-3 py-2 rounded-xl bg-[#0B1120] border border-[#27354D] text-xs text-white focus:border-blue-500 outline-none"
                  />
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="Precio Gs. (ej. 38000)"
                    value={row.price}
                    onChange={(e) => updateField(idx, 'price', e.target.value.replace(/[^\d]/g, ''))}
                    className="sm:col-span-3 px-3 py-2 rounded-xl bg-[#0B1120] border border-[#27354D] text-xs text-amber-300 font-mono focus:border-blue-500 outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Sección (ej. Pizzas)"
                    value={row.category}
                    onChange={(e) => updateField(idx, 'category', e.target.value)}
                    className="sm:col-span-3 px-3 py-2 rounded-xl bg-[#0B1120] border border-[#27354D] text-xs text-slate-200 focus:border-blue-500 outline-none"
                  />
                </div>

                <input
                  type="text"
                  placeholder="Descripción breve opcional (ingredientes, duración o garantía)"
                  value={row.description}
                  onChange={(e) => updateField(idx, 'description', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B1120] border border-[#27354D] text-xs text-slate-300 focus:border-blue-500 outline-none"
                />
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={handleAddRow}
            className="w-full py-2.5 rounded-xl border border-dashed border-[#334155] hover:border-blue-500 text-blue-300 hover:text-blue-200 text-xs font-bold cursor-pointer transition-colors"
          >
            + Agregar otro producto o servicio
          </button>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 pt-3 border-t border-[#27354D]">
            <p className="text-[11px] text-slate-400">
              Se guardarán <strong className="text-white">{validCount}</strong> ítems activos en la Mini-Web pública.
            </p>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 text-xs font-black cursor-pointer shadow-lg"
              >
                {saving ? 'Guardando...' : 'Guardar Catálogo'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
