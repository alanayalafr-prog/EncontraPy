'use client';

import React from 'react';
import PricingSection from './PricingSection';

export function PublishHeroButtons() {
  const openModal = (eventName, planId) => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(eventName, { detail: planId }));
    }
  };

  return (
    <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2 w-full sm:w-auto">
      <button
        type="button"
        onClick={() => openModal('openAddModal', 'gratuito')}
        className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-sm shadow-lg shadow-blue-600/25 transition-all hover:scale-[1.01] cursor-pointer"
      >
        Publicar mi Negocio Gratis (Gs. 0)
      </button>
      <button
        type="button"
        onClick={() => openModal('openPaymentModal', 'pro_trimestral')}
        className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm shadow-lg shadow-amber-500/20 transition-all hover:scale-[1.01] cursor-pointer"
      >
        Activar Pro Trimestral (Gs. 160.000) →
      </button>
    </div>
  );
}

export function PublicarComercioPricing() {
  return (
    <PricingSection
      onOpenPaymentModal={(planId) => {
        if (typeof window === 'undefined') return;
        if (planId === 'gratuito') {
          window.dispatchEvent(new CustomEvent('openAddModal', { detail: planId }));
        } else {
          window.dispatchEvent(new CustomEvent('openPaymentModal', { detail: planId }));
        }
      }}
    />
  );
}
