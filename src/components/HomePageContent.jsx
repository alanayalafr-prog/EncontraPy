'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import SearchBar from './SearchBar';
import FeaturedSpotlight from './FeaturedSpotlight';
import CategoryTabs from './CategoryTabs';
import BusinessCard from './BusinessCard';
import PricingSection from './PricingSection';
import MapView from './MapView';
import { CATEGORIES, CITIES } from '@/data/businesses';
import { isOpenNow } from '@/utils/businessUtils';
import { getCategoryPath, getCityPath } from '@/utils/slugUtils';
import { MIN_BUSINESSES_FOR_HUB_INDEX } from '@/utils/seoData';

const ITEMS_PER_PAGE = 16;

const planWeight = {
  premium: 3,
  pro_trimestral: 2,
  pro: 2,
  gratuito: 1,
  free: 1,
};

export default function HomePageContent({ initialBusinesses = [] }) {
  const [searchQuery, setSearchQueryState] = useState('');
  const [selectedCity, setSelectedCityState] = useState('todas');
  const [selectedCategory, setSelectedCategoryState] = useState('todos');
  const [sortBy, setSortByState] = useState('recomendados');

  const [viewMode, setViewMode] = useState('grid');
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);
  const [showAllCities, setShowAllCities] = useState(false);

  // Sincronizar filtros desde query params solo en cliente (sin usar useSearchParams para mantener SSR completo de tarjetas)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q') || '';
    const ciudad = params.get('ciudad') || 'todas';
    const categoria = params.get('categoria') || 'todos';
    const sort = params.get('sort') || 'recomendados';
    if (q) setSearchQueryState(q);
    if (ciudad !== 'todas') setSelectedCityState(ciudad);
    if (categoria !== 'todos') setSelectedCategoryState(categoria);
    if (sort !== 'recomendados') setSortByState(sort);
  }, []);

  useEffect(() => {
    setVisibleCount(ITEMS_PER_PAGE);
  }, [searchQuery, selectedCity, selectedCategory, sortBy]);

  const syncQueryParam = (key, value) => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (value && value !== 'todos' && value !== 'todas' && value !== '' && value !== 'recomendados') {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    const qs = params.toString();
    const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    window.history.replaceState(null, '', nextUrl);
  };

  const setSearchQuery = (val) => {
    setSearchQueryState(val);
    syncQueryParam('q', val);
  };
  const setSelectedCity = (val) => {
    setSelectedCityState(val);
    syncQueryParam('ciudad', val);
  };
  const setSelectedCategory = (val) => {
    setSelectedCategoryState(val);
    syncQueryParam('categoria', val);
  };
  const setSortBy = (val) => {
    setSortByState(val);
    syncQueryParam('sort', val);
  };

  const handleClearAllFilters = () => {
    setSearchQueryState('');
    setSelectedCityState('todas');
    setSelectedCategoryState('todos');
    setSortByState('recomendados');
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', window.location.pathname);
    }
  };

  const availableCities = useMemo(() => {
    const knownIds = new Set(CITIES.map((c) => c.id));
    const extraCities = [];
    for (const b of initialBusinesses) {
      if (b.city && !knownIds.has(b.city)) {
        knownIds.add(b.city);
        extraCities.push({ id: b.city, label: b.cityName || b.city });
      }
    }
    return [...CITIES, ...extraCities];
  }, [initialBusinesses]);

  const cityCounts = useMemo(() => {
    const counts = {};
    for (const b of initialBusinesses) {
      if (b.city) counts[b.city] = (counts[b.city] || 0) + 1;
    }
    return counts;
  }, [initialBusinesses]);

  const activeCityHubs = useMemo(() => {
    return availableCities
      .filter((c) => c.id !== 'todas' && (cityCounts[c.id] || 0) >= MIN_BUSINESSES_FOR_HUB_INDEX)
      .sort((a, b) => (cityCounts[b.id] || 0) - (cityCounts[a.id] || 0));
  }, [availableCities, cityCounts]);

  const categoryCounts = useMemo(() => {
    const counts = { todos: initialBusinesses.length };
    for (const cat of CATEGORIES) {
      if (cat.id !== 'todos') {
        counts[cat.id] = initialBusinesses.filter((b) => b.category === cat.id).length;
      }
    }
    return counts;
  }, [initialBusinesses]);

  const filteredBusinesses = useMemo(() => {
    const filtered = initialBusinesses.filter((b) => {
      if (selectedCity !== 'todas' && b.city !== selectedCity) return false;
      if (selectedCategory !== 'todos' && b.category !== selectedCategory && b.niche !== selectedCategory) return false;

      if (searchQuery.trim() !== '') {
        const query = searchQuery.toLowerCase().trim();
        const matchesName = b.name?.toLowerCase().includes(query);
        const matchesNiche = b.niche?.toLowerCase().includes(query);
        const matchesCategory = b.categoryLabel?.toLowerCase().includes(query);
        const matchesDesc = b.description?.toLowerCase().includes(query);
        const matchesCity = b.cityName?.toLowerCase().includes(query);
        const matchesTags = Array.isArray(b.tags) && b.tags.some((t) => t?.toLowerCase().includes(query));

        if (!matchesName && !matchesNiche && !matchesCategory && !matchesDesc && !matchesCity && !matchesTags) {
          return false;
        }
      }
      return true;
    });

    return filtered.sort((a, b) => {
      if (sortBy === 'abiertos') {
        const openA = isOpenNow(a.workingHours).isOpen ? 1 : 0;
        const openB = isOpenNow(b.workingHours).isOpen ? 1 : 0;
        if (openB !== openA) return openB - openA;
        return (a.name || '').localeCompare(b.name || '');
      }

      if (sortBy === 'nombre_asc') {
        return (a.name || '').localeCompare(b.name || '');
      }

      const planA = a.isVerified ? (a.plan || 'free').toLowerCase() : 'free';
      const planB = b.isVerified ? (b.plan || 'free').toLowerCase() : 'free';
      const weightA = planWeight[planA] || 1;
      const weightB = planWeight[planB] || 1;
      if (weightB !== weightA) return weightB - weightA;
      return (a.name || '').localeCompare(b.name || '');
    });
  }, [initialBusinesses, searchQuery, selectedCity, selectedCategory, sortBy]);

  const visibleBusinesses = useMemo(() => {
    return filteredBusinesses.slice(0, visibleCount);
  }, [filteredBusinesses, visibleCount]);

  const hasActiveFilters = Boolean(
    (selectedCategory && selectedCategory !== 'todos') ||
      (selectedCity && selectedCity !== 'todas') ||
      (searchQuery && searchQuery.trim() !== '') ||
      (sortBy && sortBy !== 'recomendados')
  );

  const activeCategoryLabel = CATEGORIES.find((c) => c.id === selectedCategory)?.label;
  const activeCityLabel = availableCities.find((c) => c.id === selectedCity)?.label;

  const getSeoText = () => {
    let text =
      'DirectorioPY es el directorio web de comercios y servicios de Paraguay para encontrar profesionales, clínicas, oficios y locales cerca tuyo.';
    if (selectedCity !== 'todas') {
      text += ` Explorá comercios y servicios disponibles en ${activeCityLabel}.`;
    }
    if (selectedCategory !== 'todos') {
      text += ` Rubro especializado en ${activeCategoryLabel?.toLowerCase()}.`;
    }
    text +=
      ' Contactá directamente por WhatsApp sin comisiones ni intermediarios.';
    return text;
  };

  return (
    <main className="flex-1 container-clean pt-3 pb-12 space-y-6">
      {/* Spotlight VIP */}
      <FeaturedSpotlight businesses={initialBusinesses} />

      {/* Compact Search & Filters Bar */}
      <SearchBar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedCity={selectedCity}
        setSelectedCity={setSelectedCity}
        cities={availableCities}
        onClearFilters={handleClearAllFilters}
      />

      {/* Dynamic Category Tabs */}
      <CategoryTabs
        categories={CATEGORIES}
        selectedCategory={selectedCategory}
        onSelectCategory={(catId) => setSelectedCategory(catId)}
        categoryCounts={categoryCounts}
      />

      {/* Quick Cities Pill Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto sm:flex-wrap sm:overflow-visible pb-1 scrollbar-none">
        <span className="text-[11px] font-bold text-slate-400 mr-1 uppercase tracking-wider shrink-0">
          Ciudades:
        </span>
        {(showAllCities ? availableCities : availableCities.slice(0, 7)).map((city) => (
          <button
            key={city.id}
            type="button"
            onClick={() => setSelectedCity(city.id)}
            className={`px-3 py-1 rounded-full text-[11px] font-semibold tracking-wide transition-all border whitespace-nowrap cursor-pointer ${
              selectedCity === city.id
                ? 'bg-amber-400 text-slate-950 border-transparent font-bold shadow-sm'
                : 'bg-[#151F32] text-slate-300 border-[#27354D] hover:bg-[#1E293B] hover:text-white'
            }`}
          >
            {city.label}
          </button>
        ))}
        {availableCities.length > 7 && (
          <button
            type="button"
            onClick={() => setShowAllCities((prev) => !prev)}
            className="px-3 py-1 rounded-full text-[11px] font-bold tracking-wide transition-all border border-blue-500/40 bg-blue-500/10 text-blue-300 hover:bg-blue-500/20 hover:text-white whitespace-nowrap cursor-pointer"
          >
            {showAllCities ? 'Ver menos' : `+${availableCities.length - 7} ciudades`}
          </button>
        )}
      </div>

      {/* Results Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#27354D] pb-3 gap-3 pt-2">
        <div className="flex items-center gap-2 flex-wrap">
          <h2 className="text-sm font-bold text-white flex items-center gap-2 tracking-wide uppercase">
            <span className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.8)]"></span>
            <span>Resultados</span>
            <span className="text-slate-400 font-semibold normal-case">
              ({filteredBusinesses.length} {filteredBusinesses.length === 1 ? 'comercio' : 'comercios'})
            </span>
          </h2>

          {selectedCategory !== 'todos' && (
            <span className="text-[11px] font-semibold bg-blue-950 text-blue-300 border border-blue-800 px-2 py-0.5 rounded-md">
              {activeCategoryLabel}
            </span>
          )}

          {selectedCity !== 'todas' && (
            <span className="text-[11px] font-semibold bg-amber-950 text-amber-300 border border-amber-800 px-2 py-0.5 rounded-md">
              {activeCityLabel}
            </span>
          )}

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearAllFilters}
              className="text-[11px] text-slate-400 hover:text-white underline cursor-pointer ml-1"
            >
              Limpiar filtros
            </button>
          )}
        </div>

        {/* Sort Selector & Grid/Map View Toggle */}
        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <div className="flex items-center gap-1.5 text-xs text-slate-300">
            <label htmlFor="sort-select" className="sr-only">
              Ordenar resultados
            </label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Ordenar resultados"
              className="bg-[#0F172A] border border-[#27354D] text-white text-xs font-semibold rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-blue-500 cursor-pointer"
            >
              <option value="recomendados">⭐ Recomendados</option>
              <option value="abiertos">🟢 Abiertos ahora</option>
              <option value="nombre_asc">🔤 Nombre (A-Z)</option>
            </select>
          </div>

          <div className="flex bg-[#0F172A] p-0.5 rounded-lg border border-[#27354D] shadow-inner">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-[#1E293B] text-white shadow-sm border border-[#334155]'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              Grilla
            </button>
            <button
              type="button"
              onClick={() => setViewMode('map')}
              className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all cursor-pointer ${
                viewMode === 'map'
                  ? 'bg-[#1E293B] text-white shadow-sm border border-[#334155]'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              Mapa
            </button>
          </div>
        </div>
      </div>

      {/* View Mode Display */}
      {viewMode === 'map' ? (
        <div className="w-full">
          <MapView businesses={filteredBusinesses} onBackToGrid={() => setViewMode('grid')} />
        </div>
      ) : filteredBusinesses.length > 0 ? (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {visibleBusinesses.map((business, index) => (
              <div
                key={business.id}
                className="animate-fadeIn"
                style={{ animationDelay: `${(index % ITEMS_PER_PAGE) * 0.02}s` }}
              >
                <BusinessCard business={business} preloadImage={index < 4} />
              </div>
            ))}
          </div>

          {visibleBusinesses.length < filteredBusinesses.length && (
            <div className="flex flex-col items-center justify-center pt-4 pb-2">
              <p className="text-xs text-slate-400 mb-3 font-medium">
                Mostrando <span className="font-bold text-white">{visibleBusinesses.length}</span> de{' '}
                <span className="font-bold text-white">{filteredBusinesses.length}</span> comercios
              </p>
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + ITEMS_PER_PAGE)}
                className="px-8 py-3 rounded-xl bg-[#151F32] hover:bg-[#1E293B] border border-[#27354D] hover:border-blue-500 text-white font-bold text-xs sm:text-sm transition-all shadow-md flex items-center gap-2 cursor-pointer hover:scale-[1.01] active:scale-[0.99]"
              >
                <span>Cargar más comercios</span>
                <span className="text-amber-400 font-extrabold">↓</span>
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="text-center py-16 px-4 bg-[#0F172A] rounded-2xl border border-[#27354D]/60 shadow-inner max-w-2xl mx-auto">
          <div className="w-14 h-14 bg-[#151F32] rounded-2xl flex items-center justify-center mx-auto mb-4 border border-[#27354D] text-2xl">
            🔍
          </div>
          <h3 className="text-lg font-bold text-white mb-1.5">No encontramos comercios</h3>
          <p className="text-slate-400 text-xs sm:text-sm max-w-md mx-auto mb-5 leading-relaxed">
            No hay resultados para &ldquo;{searchQuery || activeCategoryLabel || activeCityLabel}&rdquo;. Probá buscando en otra ciudad o explorá nuestros rubros principales:
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
            <Link
              href="/ciudad/asuncion"
              className="px-3 py-1.5 rounded-lg bg-[#151F32] hover:bg-[#1E293B] border border-[#27354D] text-slate-200 text-xs font-medium"
            >
              📍 Asunción
            </Link>
            <Link
              href="/ciudad/luque"
              className="px-3 py-1.5 rounded-lg bg-[#151F32] hover:bg-[#1E293B] border border-[#27354D] text-slate-200 text-xs font-medium"
            >
              📍 Luque
            </Link>
            <Link
              href="/rubro/oficios"
              className="px-3 py-1.5 rounded-lg bg-[#151F32] hover:bg-[#1E293B] border border-[#27354D] text-slate-200 text-xs font-medium"
            >
              🛠️ Oficios y Servicios
            </Link>
            <Link
              href="/rubro/gastronomia"
              className="px-3 py-1.5 rounded-lg bg-[#151F32] hover:bg-[#1E293B] border border-[#27354D] text-slate-200 text-xs font-medium"
            >
              🍽️ Gastronomía
            </Link>
          </div>

          <button
            type="button"
            onClick={handleClearAllFilters}
            className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-all shadow-md cursor-pointer hover:scale-105"
          >
            Limpiar todos los filtros
          </button>
        </div>
      )}

      {/* Hubs SEO rastreables por Rubro y Ciudad */}
      <section className="bg-[#151F32]/50 border border-[#27354D] rounded-2xl p-5 sm:p-6 space-y-5 mt-8">
        <div className="space-y-1.5">
          <h2 className="font-extrabold text-white text-base sm:text-lg">
            Explorá comercios en Paraguay por rubro y ciudad 🇵🇾
          </h2>
          <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">{getSeoText()}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Enlaces reales a Rubros */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-blue-400">
              Guías por Rubro
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {CATEGORIES.filter((c) => c.id !== 'todos').map((cat) => (
                <Link
                  key={cat.id}
                  href={getCategoryPath(cat.id)}
                  className="p-3 rounded-xl bg-[#0F172A] hover:bg-[#1C2942] border border-[#27354D] hover:border-blue-500/60 transition-colors flex items-center justify-between gap-2"
                >
                  <span className="text-xs font-bold text-white">{cat.label}</span>
                  <span className="text-[11px] font-semibold text-amber-400 shrink-0">
                    {categoryCounts[cat.id] || 0} →
                  </span>
                </Link>
              ))}
            </div>
          </div>

          {/* Enlaces reales a Ciudades Activas */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400">
              Guías por Ciudad
            </h3>
            <div className="flex flex-wrap gap-2">
              {activeCityHubs.map((city) => (
                <Link
                  key={city.id}
                  href={getCityPath(city.id)}
                  className="px-3 py-2 rounded-xl bg-[#0F172A] hover:bg-[#1C2942] border border-[#27354D] hover:border-amber-400/60 text-xs font-semibold text-slate-200 hover:text-white transition-colors inline-flex items-center gap-1.5"
                >
                  <span>📍 {city.label}</span>
                  <span className="text-[10px] text-slate-400">({cityCounts[city.id]})</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section with FAQ & 4-step flow */}
      <PricingSection
        onOpenPaymentModal={(planId) => {
          if (planId === 'gratuito') {
            window.dispatchEvent(new CustomEvent('openAddModal', { detail: planId }));
          } else {
            window.dispatchEvent(new CustomEvent('openPaymentModal', { detail: planId }));
          }
        }}
      />
    </main>
  );
}
