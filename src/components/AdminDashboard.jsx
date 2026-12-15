'use client';
import React, { useState, useEffect, useMemo } from 'react';
import {
  ShieldCheckIcon,
  WhatsAppIcon,
  MapPinIcon,
  PhoneIcon,
  SearchIcon,
  FilterIcon,
  CheckCircleIcon,
  SparklesIcon,
  GlobeIcon,
  CopyIcon,
} from './Icons';
import {
  formatWhatsAppNumber,
  isParaguayMobileWhatsApp,
  isLikelyChainOrLargeEntity,
} from '../utils/phoneUtils';
import { getRepresentativeImage } from '../utils/businessUtils';
import { getHumanBusinessName, getMiniWebPath, getMiniWebUrl } from '../utils/slugUtils';
import { sanitizeCatalogItems } from '../utils/catalogUtils';
import AdminCatalogModal from './AdminCatalogModal';
import QrPosterModal from './QrPosterModal';
import { supabase } from '../config/supabase';

const LOCAL_CRM_KEY = 'dpy_crm_local_fallback_v1';
const DAILY_SAFE_LIMIT = 25;
const DAILY_BATCH_SIZE = 20;

const CRM_STATUSES = [
  {
    id: 'sin_contactar',
    label: 'Sin contactar',
    short: 'Sin contactar',
    badgeClass: 'bg-slate-800/90 text-slate-300 border-slate-600/60',
  },
  {
    id: 'contactado',
    label: 'Contactado',
    short: 'Contactado',
    badgeClass: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
  },
  {
    id: 'respondio',
    label: 'Respondió',
    short: 'Respondió',
    badgeClass: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
  },
  {
    id: 'interesado',
    label: 'Interesado / Pidió SIPAP',
    short: 'Interesado',
    badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  },
  {
    id: 'cliente_pro',
    label: 'Cliente Pro / VIP',
    short: 'Cliente Pro',
    badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  },
  {
    id: 'no_interesado',
    label: 'No interesado',
    short: 'No interesado',
    badgeClass: 'bg-zinc-800 text-zinc-400 border-zinc-700',
  },
];

const CRM_STATUS_MAP = Object.fromEntries(CRM_STATUSES.map((s) => [s.id, s]));

const DEFAULT_MESSAGE = `Buen día! ¿Hablo con el dueño o encargado de {nombre_corto}? Soy Alan de DirectorioPY.

Vi su perfil en Google Maps en {ciudad} y les armé gratis una Mini-Web móvil para compartir por Instagram y WhatsApp (con sus horarios, mapa GPS y botón directo a este número).

¿Me dan permiso para pasarles el enlace así la ven sin compromiso?`;

const TEMPLATES = [
  {
    id: 'paso1_permiso',
    title: '🚀 1. Paso 1: Permiso SIN LINK (Anti-Spam)',
    text: DEFAULT_MESSAGE,
  },
  {
    id: 'paso2_entrega',
    title: '🎁 2. Paso 2: Enviar Mini-Web (Si dijo "Sí")',
    text: `¡Genial, gracias! Acá tienen la Mini-Web de {nombre_corto} ya funcionando:
{link_miniweb}

Es 100% gratis para probarla. Si les gusta, me pasan su logo o 2 fotos reales y su Instagram por acá, y la dejamos lista hoy mismo para poner en su bio y compartir por WhatsApp.`,
  },
  {
    id: 'fundadores_gratis',
    title: '🏆 3. Oferta Fundadores (3 Meses Pro Gratis)',
    text: `¡Buenísimo que les gustó! Estamos armando los primeros 10 casos reales en {ciudad} y les puedo activar el Plan Pro (con su logo real, galería de fotos, redes e insignia verificada) 100% GRATIS por 3 meses, sin compromiso.

Solo les pediría probar el link en su Instagram/WhatsApp y contarme qué función extra les serviría más. ¿Me pasan su logo y su @ de Instagram por acá?`,
  },
  {
    id: 'seguimiento_3d',
    title: '🔁 4. Seguimiento Suave (+3 días)',
    text: `Hola equipo de {nombre_corto}! Te escribo cortito por el mensaje anterior sobre la Mini-Web gratuita que les armé para {ciudad}. Si no les sirve ahora no hay problema, decime nomás y no te vuelvo a molestar. ¡Saludos!`,
  },
  {
    id: 'cierre_sipap',
    title: '⭐ 5. Cierre Plan Pro / VIP + SIPAP',
    text: `¡Genial! Para dejar la Mini-Web de {nombre_corto} completa con su logo real, catálogo con pedidos a WhatsApp, código QR imprimible, galería de fotos, redes sociales e insignia verificada en {ciudad}:
• Plan Pro Mensual: Gs. 67.000 / mes
• Plan Pro Trimestral (más elegido): Gs. 160.000 por 3 meses
• Plan VIP Anual: Gs. 560.000 / año

Transferencia SIPAP — Banco Atlas · Alias: 4318506. Me pasás el comprobante por acá y lo activamos hoy mismo.`,
  },
  {
    id: 'catalogo_qr_gastro',
    title: '🍔 6. Paso 1: Menú/Catálogo + QR (0% comisión)',
    text: `Buen día! ¿Hablo con el dueño o encargado de {nombre_corto}? Soy Alan de DirectorioPY.

Vi su local en {ciudad} y les preparé gratis una muestra de Menú/Catálogo digital con carrito directo a este WhatsApp (sin pagar comisiones de apps de delivery) + afiche QR imprimible para el local.

¿Te puedo pasar el enlace y el QR de prueba para que lo veas sin compromiso?`,
  },
];

function isQualifiedPymeLead(b) {
  return (
    isParaguayMobileWhatsApp(b?.whatsappNumber || b?.phone) &&
    !isLikelyChainOrLargeEntity(b)
  );
}

function isPaidPlan(plan) {
  return plan === 'pro' || plan === 'pro_trimestral' || plan === 'premium';
}

function getEffectiveCrmStatus(b) {
  if (b?.crm_status && CRM_STATUS_MAP[b.crm_status]) return b.crm_status;
  return isPaidPlan(b?.plan) ? 'cliente_pro' : 'sin_contactar';
}

function isSameLocalDay(isoDate) {
  if (!isoDate) return false;
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return false;
  const now = new Date();
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
}

function isFollowUpDue(b) {
  if (!b?.follow_up_at) return false;
  const status = getEffectiveCrmStatus(b);
  if (status === 'cliente_pro' || status === 'no_interesado') return false;
  const dueDate = new Date(b.follow_up_at);
  if (Number.isNaN(dueDate.getTime())) return false;
  return dueDate.getTime() <= Date.now();
}

function formatShortDate(isoDate) {
  if (!isoDate) return '';
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('es-PY', { day: '2-digit', month: '2-digit' });
}

function addDaysIso(days) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
}

function normalizeText(str) {
  return (str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function readLocalCrmMap() {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(LOCAL_CRM_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeLocalCrmEntry(id, patch) {
  if (typeof window === 'undefined') return;
  try {
    const current = readLocalCrmMap();
    current[String(id)] = { ...(current[String(id)] || {}), ...patch };
    window.localStorage.setItem(LOCAL_CRM_KEY, JSON.stringify(current));
  } catch {
    // ignorar errores de cuota localStorage
  }
}

export default function AdminDashboard() {
  const [password, setPassword] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authChecking, setAuthChecking] = useState(false);
  const [businesses, setBusinesses] = useState([]);
  const [loading, setLoading] = useState(false);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNiche, setSelectedNiche] = useState('todos');
  const [selectedCity, setSelectedCity] = useState('todas');
  const [selectedPlan, setSelectedPlan] = useState('all'); // 'all' | 'free' | 'premium'
  const [selectedCrmStatus, setSelectedCrmStatus] = useState('todos'); // 'todos' | 'seguimiento_hoy' | crm_status
  const [selectedLeadQuality, setSelectedLeadQuality] = useState('todos'); // 'todos' | 'aptos_sin_web' | 'aptos' | 'movil' | 'descartables'
  const [dailyBatchOnly, setDailyBatchOnly] = useState(false);

  // Message & Customization
  const [customMessage, setCustomMessage] = useState(DEFAULT_MESSAGE);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [copiedAll, setCopiedAll] = useState(false);
  const [copiedBusinessId, setCopiedBusinessId] = useState(null);

  // CRM Editing state
  const [savingId, setSavingId] = useState(null);
  const [openNotesId, setOpenNotesId] = useState(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [openPlanMenuId, setOpenPlanMenuId] = useState(null);
  const [catalogModalBusiness, setCatalogModalBusiness] = useState(null);
  const [qrModalBusiness, setQrModalBusiness] = useState(null);
  const [needsMigration, setNeedsMigration] = useState(false);
  const [needsCatalogMigration, setNeedsCatalogMigration] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3200);
  };

  useEffect(() => {
    fetch('/api/admin/auth')
      .then((res) => (res.ok ? res.json() : { authenticated: false }))
      .then((data) => {
        if (data?.authenticated) setIsAuthenticated(true);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      setLoading(true);
      supabase
        .from('businesses')
        .select('*')
        .order('created_at', { ascending: false })
        .then(({ data }) => {
          setLoading(false);
          if (data) {
            const hasCrmColumn = data.length > 0 && Object.prototype.hasOwnProperty.call(data[0], 'crm_status');
            if (!hasCrmColumn) {
              setNeedsMigration(true);
              const localMap = readLocalCrmMap();
              setBusinesses(
                data.map((b) => ({
                  ...b,
                  ...(localMap[String(b.id)] || {}),
                }))
              );
            } else {
              setNeedsMigration(false);
              setBusinesses(data);
            }
          }
        });
    }
  }, [isAuthenticated]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthChecking(true);
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        setIsAuthenticated(true);
        setPassword('');
      } else {
        alert('Contraseña incorrecta');
      }
    } catch {
      alert('No se pudo validar la sesión. Intentá nuevamente.');
    } finally {
      setAuthChecking(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/admin/auth', { method: 'DELETE' });
    } catch {
      // continuar
    }
    setIsAuthenticated(false);
  };

  // Persiste cambios CRM / Plan vía API segura (con respaldo localStorage si falta migración SQL)
  const updateBusinessCrm = async (business, payload, successLabel) => {
    setSavingId(business.id);
    const optimisticPatch = { ...payload };
    if (payload.increment_contact) {
      optimisticPatch.contact_count = (business.contact_count || 0) + 1;
      delete optimisticPatch.increment_contact;
    }

    // Actualización optimista inmediata
    setBusinesses((prev) =>
      prev.map((item) => (item.id === business.id ? { ...item, ...optimisticPatch } : item))
    );

    try {
      const res = await fetch('/api/admin/crm', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: business.id, ...payload }),
      });
      const json = await res.json();

      if (res.ok && json?.ok && json.business) {
        setBusinesses((prev) =>
          prev.map((item) => (item.id === business.id ? { ...item, ...json.business } : item))
        );
        if (successLabel) showToast(successLabel);
        return true;
      } else if (json?.needsCatalogMigration) {
        setNeedsCatalogMigration(true);
        writeLocalCrmEntry(business.id, optimisticPatch);
        showToast('Ejecutá supabase_migration_catalog.sql en Supabase para guardar catálogos en la nube');
        return false;
      } else if (json?.needsMigration) {
        setNeedsMigration(true);
        writeLocalCrmEntry(business.id, optimisticPatch);
        if (successLabel) showToast(`${successLabel} (guardado local hasta ejecutar SQL)`);
        return false;
      } else {
        writeLocalCrmEntry(business.id, optimisticPatch);
        showToast(json?.error || 'Guardado en modo local');
        return false;
      }
    } catch {
      writeLocalCrmEntry(business.id, optimisticPatch);
      showToast('Sin conexión al servidor — guardado local temporal');
      return false;
    } finally {
      setSavingId(null);
    }
  };

  const handleSaveCatalog = async (business, catalogItems) => {
    const ok = await updateBusinessCrm(
      business,
      { catalog: catalogItems },
      `Catálogo guardado (${catalogItems.length} ítems) en ${getHumanBusinessName(business.name)}`
    );
    if (ok) {
      setCatalogModalBusiness(null);
    }
  };

  const handleWhatsAppContactClick = (b) => {
    const currentStatus = getEffectiveCrmStatus(b);
    const nextStatus = currentStatus === 'sin_contactar' ? 'contactado' : currentStatus;
    const nowIso = new Date().toISOString();
    const followUpIso =
      nextStatus === 'cliente_pro' || nextStatus === 'no_interesado' ? null : addDaysIso(3);

    updateBusinessCrm(
      b,
      {
        crm_status: nextStatus,
        last_contacted_at: nowIso,
        follow_up_at: followUpIso,
        increment_contact: true,
      },
      `Registrado contacto con ${getHumanBusinessName(b.name)}`
    );
  };

  const handleActivatePlan = (b, planType) => {
    setOpenPlanMenuId(null);
    if (planType === 'free') {
      updateBusinessCrm(
        b,
        {
          plan: 'free',
          expires_at: null,
          crm_status: 'contactado',
        },
        `${getHumanBusinessName(b.name)} pasado a Plan Gratis`
      );
      return;
    }

    const days = planType === 'pro' ? 30 : planType === 'pro_trimestral' ? 90 : 365;
    const label =
      planType === 'pro'
        ? 'Pro Mensual (30 días)'
        : planType === 'pro_trimestral'
          ? 'Pro Trimestral (90 días)'
          : 'VIP Anual (365 días)';

    updateBusinessCrm(
      b,
      {
        plan: planType,
        isVerified: true,
        expires_at: addDaysIso(days),
        crm_status: 'cliente_pro',
        follow_up_at: null,
      },
      `Activado ${label} en ${getHumanBusinessName(b.name)}`
    );
  };

  // Extract unique niches/rubros with counts
  const nichesList = useMemo(() => {
    const counts = {};
    businesses.forEach((b) => {
      const niche = b.niche || b.category || 'Otros';
      counts[niche] = (counts[niche] || 0) + 1;
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [businesses]);

  // Extract unique cities with counts
  const citiesList = useMemo(() => {
    const counts = {};
    businesses.forEach((b) => {
      const city = b.cityName || b.city || 'Otras';
      counts[city] = (counts[city] || 0) + 1;
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [businesses]);

  // CRM Metrics
  const metrics = useMemo(() => {
    let free = 0;
    let paid = 0;
    let sinContactar = 0;
    let contactedToday = 0;
    let activeReplies = 0;
    let followUpsDue = 0;
    let qualifiedNoWeb = 0;
    let qualifiedTotal = 0;
    let invalidOrChain = 0;

    for (const b of businesses) {
      if (isPaidPlan(b.plan)) paid++;
      else free++;

      const st = getEffectiveCrmStatus(b);
      if (st === 'sin_contactar') sinContactar++;
      if (st === 'respondio' || st === 'interesado') activeReplies++;
      if (isSameLocalDay(b.last_contacted_at)) contactedToday++;
      if (isFollowUpDue(b)) followUpsDue++;

      if (isQualifiedPymeLead(b)) {
        qualifiedTotal++;
        if (!b.website) qualifiedNoWeb++;
      } else {
        invalidOrChain++;
      }
    }

    return {
      free,
      paid,
      sinContactar,
      contactedToday,
      activeReplies,
      followUpsDue,
      qualifiedNoWeb,
      qualifiedTotal,
      invalidOrChain,
    };
  }, [businesses]);

  // Filtered list
  const filteredBusinesses = useMemo(() => {
    const base = businesses.filter((b) => {
      const hasValidMobile = isParaguayMobileWhatsApp(b.whatsappNumber || b.phone);
      const isChain = isLikelyChainOrLargeEntity(b);
      const isQualified = hasValidMobile && !isChain;

      // Modo Tanda Diaria Segura: solo PyMEs sin contactar, con celular móvil real y sin cadenas grandes
      if (dailyBatchOnly) {
        if (getEffectiveCrmStatus(b) !== 'sin_contactar') return false;
        if (!isQualified) return false;
      }

      // Calidad de lead
      if (selectedLeadQuality === 'aptos_sin_web' && (!isQualified || Boolean(b.website))) {
        return false;
      }
      if (selectedLeadQuality === 'aptos' && !isQualified) {
        return false;
      }
      if (selectedLeadQuality === 'movil' && !hasValidMobile) {
        return false;
      }
      if (selectedLeadQuality === 'descartables' && isQualified) {
        return false;
      }

      // Plan filter
      if (selectedPlan === 'free' && isPaidPlan(b.plan)) return false;
      if (selectedPlan === 'premium' && !isPaidPlan(b.plan)) return false;

      // CRM status filter
      if (selectedCrmStatus === 'seguimiento_hoy') {
        if (!isFollowUpDue(b)) return false;
      } else if (selectedCrmStatus !== 'todos') {
        if (getEffectiveCrmStatus(b) !== selectedCrmStatus) return false;
      }

      // Niche / Rubro filter
      if (selectedNiche !== 'todos') {
        const bNiche = normalizeText(b.niche || b.category);
        const target = normalizeText(selectedNiche);
        if (bNiche !== target && !bNiche.includes(target)) {
          return false;
        }
      }

      // City filter
      if (selectedCity !== 'todas') {
        const bCity = normalizeText(b.cityName || b.city);
        if (bCity !== normalizeText(selectedCity)) {
          return false;
        }
      }

      // Search Query (insensible a mayúsculas y tildes)
      if (searchQuery.trim() !== '') {
        const q = normalizeText(searchQuery.trim());
        const matchesName = normalizeText(b.name).includes(q);
        const matchesPhone = normalizeText(b.whatsappNumber || b.phone).includes(q);
        const matchesCity = normalizeText(b.cityName || b.city).includes(q);
        const matchesNiche = normalizeText(b.niche || b.category).includes(q);
        const matchesAddress = normalizeText(b.address).includes(q);
        const matchesNotes = normalizeText(b.crm_notes).includes(q);
        if (!matchesName && !matchesPhone && !matchesCity && !matchesNiche && !matchesAddress && !matchesNotes) {
          return false;
        }
      }

      return true;
    });

    if (dailyBatchOnly) {
      // Priorizar PyMEs sin sitio web propio al inicio de la tanda diaria
      const prioritized = [...base].sort((a, b) => Number(Boolean(a.website)) - Number(Boolean(b.website)));
      return prioritized.slice(0, DAILY_BATCH_SIZE);
    }

    return base;
  }, [
    businesses,
    dailyBatchOnly,
    selectedLeadQuality,
    selectedPlan,
    selectedCrmStatus,
    selectedNiche,
    selectedCity,
    searchQuery,
  ]);

  const getMarketingMessage = (b) => {
    let msg = customMessage;
    const shortName = getHumanBusinessName(b?.name || '');
    const miniWebUrl = getMiniWebUrl(b);
    const sampleUrl = getMiniWebUrl(b, { isSample: true });

    msg = msg.replaceAll('{nombre_corto}', shortName);
    msg = msg.replaceAll('{nombre}', b?.name || '');
    msg = msg.replaceAll('{rubro}', b?.niche || b?.category || 'tu rubro');
    msg = msg.replaceAll('{ciudad}', b?.cityName || b?.city || 'Paraguay');
    msg = msg.replaceAll('{visitas}', String(b?.profile_views || 0));
    msg = msg.replaceAll('{clics}', String(b?.whatsapp_clicks || 0));
    msg = msg.replaceAll('{link_miniweb}', miniWebUrl);
    msg = msg.replaceAll('{link_catalogo_demo}', `${miniWebUrl}?catalogo=demo`);
    msg = msg.replaceAll('{link_muestra}', sampleUrl);
    return msg;
  };

  const handleCopyMiniWebLink = (b) => {
    const url = getMiniWebUrl(b);
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(url);
      setCopiedBusinessId(b.id);
      setTimeout(() => setCopiedBusinessId(null), 2000);
    }
  };

  const handleCopyAllPhones = () => {
    const phones = filteredBusinesses
      .filter((b) => isParaguayMobileWhatsApp(b.whatsappNumber || b.phone))
      .map((b) => formatWhatsAppNumber(b.whatsappNumber || b.phone))
      .filter(Boolean)
      .join('\n');

    if (phones) {
      navigator.clipboard.writeText(phones);
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 2500);
    } else {
      alert('No hay celulares móviles válidos para WhatsApp en la lista filtrada.');
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <form onSubmit={handleLogin} className="glass-panel p-8 rounded-3xl max-w-sm w-full space-y-6">
          <div className="text-center">
            <div className="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-blue-500/50">
              <ShieldCheckIcon className="w-8 h-8 text-blue-400" />
            </div>
            <h2 className="text-2xl font-bold text-white">Panel CRM de Ventas</h2>
            <p className="text-sm text-slate-400 mt-2">Acceso restringido</p>
          </div>
          <input
            type="password"
            placeholder="Contraseña"
            className="w-full px-4 py-3 rounded-xl bg-black/40 border border-[#27354D] text-white focus:outline-none focus:border-blue-500"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button
            type="submit"
            disabled={authChecking}
            className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white font-semibold transition-colors shadow-lg shadow-blue-500/30 cursor-pointer"
          >
            {authChecking ? 'Validando...' : 'Ingresar'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 md:p-8 space-y-6 animate-fadeIn max-w-7xl mx-auto pt-24">
      {/* Toast flotante */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl bg-emerald-600 text-white text-xs sm:text-sm font-bold shadow-2xl border border-emerald-400/40">
          ✅ {toastMessage}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#27354D] pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-3">
            <ShieldCheckIcon className="w-8 h-8 text-blue-400 shrink-0" />
            Mini-CRM & Ventas DirectorioPY
          </h1>
          <p className="text-slate-400 mt-1 text-xs sm:text-sm">
            Seguimiento de contactos, tandas diarias seguras por WhatsApp y activación de planes SIPAP en 1 clic.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => {
              setDailyBatchOnly(!dailyBatchOnly);
              if (!dailyBatchOnly) {
                setSelectedCrmStatus('todos');
                setSelectedPlan('free');
              }
            }}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center gap-2 cursor-pointer border ${
              dailyBatchOnly
                ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-lg shadow-emerald-500/20'
                : 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border-emerald-500/40'
            }`}
            title="Muestra los próximos 20 comercios PyME sin contactar, con celular móvil real y sin cadenas grandes (priorizando los que no tienen web)"
          >
            <span>🚀 {dailyBatchOnly ? 'Viendo Tanda Segura (20 aptos)' : 'Tanda de Hoy (20 PyMEs aptas)'}</span>
          </button>

          <button
            onClick={handleCopyAllPhones}
            className="px-3.5 py-2.5 rounded-xl bg-[#1E293B] hover:bg-[#27354D] border border-[#334155] text-slate-200 hover:text-white font-bold text-xs transition-all flex items-center gap-2 cursor-pointer"
          >
            {copiedAll ? (
              <>
                <CheckCircleIcon className="w-4 h-4 text-green-400" />
                <span className="text-green-400">¡Copiados ({filteredBusinesses.length})!</span>
              </>
            ) : (
              <span>📋 Copiar Teléfonos ({filteredBusinesses.length})</span>
            )}
          </button>

          <button
            onClick={handleLogout}
            className="px-3.5 py-2.5 rounded-xl bg-[#151F32] border border-[#27354D] text-slate-300 hover:text-white transition-colors text-xs font-semibold cursor-pointer"
          >
            Cerrar Sesión
          </button>
        </div>
      </div>

      {/* Aviso si falta correr supabase_migration_crm.sql */}
      {needsMigration && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/40 text-amber-200 text-xs sm:text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="font-bold text-amber-300">
              ⚠️ Modo local temporal activo: faltan las columnas CRM en Supabase
            </p>
            <p className="text-amber-100/80 mt-0.5">
              Tus cambios se están guardando en este navegador. Para sincronizarlos en Supabase entre todos tus dispositivos, ejecutá el archivo{' '}
              <code className="px-1.5 py-0.5 rounded bg-black/40 text-amber-300">supabase_migration_crm.sql</code> en el SQL Editor de Supabase y recargá la página.
            </p>
          </div>
        </div>
      )}

      {/* Aviso si falta correr supabase_migration_catalog.sql */}
      {needsCatalogMigration && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/40 text-amber-200 text-xs sm:text-sm">
          <p className="font-bold text-amber-300">
            ⚠️ Falta ejecutar la migración SQL de Catálogo en Supabase
          </p>
          <p className="text-amber-100/80 mt-0.5">
            Para guardar menús y catálogos reales en la base de datos, ejecutá{' '}
            <code className="px-1.5 py-0.5 rounded bg-black/40 text-amber-300">supabase_migration_catalog.sql</code>{' '}
            en el SQL Editor de Supabase y recargá la página. Mientras tanto podés seguir usando los links de vista previa{' '}
            <code className="px-1.5 py-0.5 rounded bg-black/40 text-amber-300">?catalogo=demo</code>.
          </p>
        </div>
      )}

      {/* Funnel Metrics Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <button
          type="button"
          onClick={() => {
            setDailyBatchOnly(false);
            setSelectedCrmStatus('todos');
            setSelectedPlan('all');
          }}
          className="glass-panel p-3.5 rounded-2xl border border-[#27354D] text-left hover:border-slate-500 transition-colors cursor-pointer"
        >
          <p className="text-[11px] text-slate-400 font-semibold uppercase">Total Comercios</p>
          <p className="text-2xl font-black text-white mt-0.5">{businesses.length}</p>
        </button>

        <button
          type="button"
          onClick={() => {
            setDailyBatchOnly(false);
            setSelectedCrmStatus('sin_contactar');
            setSelectedPlan('all');
          }}
          className="glass-panel p-3.5 rounded-2xl border border-slate-600/40 text-left hover:border-slate-400 transition-colors cursor-pointer"
        >
          <p className="text-[11px] text-slate-300 font-semibold uppercase">Sin Contactar</p>
          <p className="text-2xl font-black text-slate-200 mt-0.5">{metrics.sinContactar}</p>
        </button>

        <div className="glass-panel p-3.5 rounded-2xl border border-blue-500/30 bg-blue-500/5">
          <p className="text-[11px] text-blue-300 font-semibold uppercase">Contactados Hoy</p>
          <p className="text-2xl font-black text-blue-400 mt-0.5">
            {metrics.contactedToday}
            <span className="text-xs font-semibold text-slate-400"> / {DAILY_SAFE_LIMIT}</span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setDailyBatchOnly(false);
            setSelectedCrmStatus('interesado');
            setSelectedPlan('all');
          }}
          className="glass-panel p-3.5 rounded-2xl border border-amber-500/30 bg-amber-500/5 text-left hover:border-amber-400 transition-colors cursor-pointer"
        >
          <p className="text-[11px] text-amber-300 font-semibold uppercase">Respondieron / Calientes</p>
          <p className="text-2xl font-black text-amber-400 mt-0.5">{metrics.activeReplies}</p>
        </button>

        <button
          type="button"
          onClick={() => {
            setDailyBatchOnly(false);
            setSelectedCrmStatus('seguimiento_hoy');
            setSelectedPlan('all');
          }}
          className={`glass-panel p-3.5 rounded-2xl border text-left transition-colors cursor-pointer ${
            metrics.followUpsDue > 0
              ? 'border-rose-500/50 bg-rose-500/10 hover:border-rose-400'
              : 'border-[#27354D] hover:border-slate-500'
          }`}
        >
          <p className="text-[11px] text-rose-300 font-semibold uppercase">Seguimiento Hoy</p>
          <p className="text-2xl font-black text-rose-400 mt-0.5">{metrics.followUpsDue}</p>
        </button>

        <button
          type="button"
          onClick={() => {
            setDailyBatchOnly(false);
            setSelectedCrmStatus('todos');
            setSelectedPlan('premium');
          }}
          className="glass-panel p-3.5 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 text-left hover:border-emerald-400 transition-colors cursor-pointer"
        >
          <p className="text-[11px] text-emerald-300 font-semibold uppercase">Clientes Pro / VIP</p>
          <p className="text-2xl font-black text-emerald-400 mt-0.5">{metrics.paid}</p>
        </button>
      </div>

      {/* Message Customization Box */}
      <div className="glass-panel p-5 rounded-2xl border border-[#27354D] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <SparklesIcon className="w-5 h-5 text-amber-400" />
            <h2 className="text-base font-bold text-white">Mensaje de WhatsApp a Enviar</h2>
          </div>
          <button
            onClick={() => setIsEditorOpen(!isEditorOpen)}
            className="text-xs text-amber-400 hover:text-amber-300 font-bold px-3 py-1.5 rounded-lg bg-amber-400/10 border border-amber-400/20 cursor-pointer self-start sm:self-auto"
          >
            {isEditorOpen ? 'Ocultar Plantillas' : '✏️ Elegir Plantilla / Editar Mensaje'}
          </button>
        </div>

        <div className="p-3.5 rounded-xl bg-[#0B1120] border border-[#27354D]/80 text-xs sm:text-sm text-slate-200">
          <p className="italic text-slate-300 whitespace-pre-line">&ldquo;{customMessage}&rdquo;</p>
          <p className="text-[11px] text-slate-500 mt-2">
            Variables: <code className="text-amber-400">{'{nombre_corto}'}</code>,{' '}
            <code className="text-amber-400">{'{link_miniweb}'}</code>,{' '}
            <code className="text-amber-400">{'{link_catalogo_demo}'}</code>,{' '}
            <code className="text-amber-400">{'{link_muestra}'}</code>,{' '}
            <code className="text-amber-400">{'{ciudad}'}</code>,{' '}
            <code className="text-amber-400">{'{rubro}'}</code>,{' '}
            <code className="text-amber-400">{'{visitas}'}</code> y{' '}
            <code className="text-amber-400">{'{clics}'}</code>.
          </p>
        </div>

        {isEditorOpen && (
          <div className="space-y-4 pt-3 border-t border-[#27354D]/60 animate-fadeIn">
            <div>
              <label className="text-xs font-bold text-slate-300 mb-2 block">Plantillas listas para cada etapa:</label>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {TEMPLATES.map((tmpl) => (
                  <button
                    key={tmpl.id}
                    type="button"
                    onClick={() => setCustomMessage(tmpl.text)}
                    className={`p-3 rounded-xl text-left text-xs transition-all border cursor-pointer ${
                      customMessage === tmpl.text
                        ? 'bg-blue-600/20 border-blue-500 text-white font-bold'
                        : 'bg-[#151F32] border-[#27354D] text-slate-300 hover:bg-[#1E293B]'
                    }`}
                  >
                    <p className="font-bold text-white mb-1">{tmpl.title}</p>
                    <p className="text-[11px] text-slate-400 line-clamp-2">{tmpl.text}</p>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-300 mb-1.5 block">Personalizar texto:</label>
              <textarea
                rows={4}
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#0F172A] border border-[#27354D] text-white text-sm focus:outline-none focus:border-blue-500 font-sans"
              />
              <button
                type="button"
                onClick={() => setCustomMessage(DEFAULT_MESSAGE)}
                className="text-xs text-slate-400 hover:text-slate-200 mt-1 cursor-pointer underline"
              >
                Restablecer mensaje original
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Filter Toolbar */}
      <div className="glass-panel p-5 rounded-2xl border border-[#27354D] space-y-4">
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#27354D]/50">
          <div className="flex items-center gap-2">
            <FilterIcon className="w-5 h-5 text-blue-400" />
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">Filtros CRM y Búsqueda</h2>
          </div>
          {(selectedNiche !== 'todos' ||
            selectedCity !== 'todas' ||
            selectedPlan !== 'all' ||
            selectedCrmStatus !== 'todos' ||
            selectedLeadQuality !== 'todos' ||
            dailyBatchOnly ||
            searchQuery) && (
            <button
              type="button"
              onClick={() => {
                setSelectedNiche('todos');
                setSelectedCity('todas');
                setSelectedPlan('all');
                setSelectedCrmStatus('todos');
                setSelectedLeadQuality('todos');
                setDailyBatchOnly(false);
                setSearchQuery('');
              }}
              className="text-xs text-amber-400 hover:text-amber-300 font-bold underline cursor-pointer"
            >
              Limpiar Filtros
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          {/* Search text */}
          <div className="relative">
            <SearchIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Buscar nombre, teléfono o nota..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#0F172A] border border-[#27354D] text-white text-xs sm:text-sm focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* Estado CRM */}
          <div>
            <select
              value={selectedCrmStatus}
              onChange={(e) => {
                setDailyBatchOnly(false);
                setSelectedCrmStatus(e.target.value);
              }}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F172A] border border-[#27354D] text-white text-xs sm:text-sm focus:outline-none focus:border-blue-500 cursor-pointer"
            >
              <option value="todos">📌 Todos los Estados CRM</option>
              <option value="seguimiento_hoy">🔔 Seguimiento Vencido ({metrics.followUpsDue})</option>
              {CRM_STATUSES.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.label}
                </option>
              ))}
            </select>
          </div>

          {/* Rubro */}
          <div>
            <select
              value={selectedNiche}
              onChange={(e) => setSelectedNiche(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F172A] border border-[#27354D] text-white text-xs sm:text-sm focus:outline-none focus:border-blue-500 cursor-pointer"
            >
              <option value="todos">🔧 Todos los Rubros ({businesses.length})</option>
              {nichesList.map(([niche, count]) => (
                <option key={niche} value={niche}>
                  {niche} ({count})
                </option>
              ))}
            </select>
          </div>

          {/* Ciudad */}
          <div>
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F172A] border border-[#27354D] text-white text-xs sm:text-sm focus:outline-none focus:border-blue-500 cursor-pointer"
            >
              <option value="todas">📍 Todas las Ciudades ({businesses.length})</option>
              {citiesList.map(([city, count]) => (
                <option key={city} value={city}>
                  {city} ({count})
                </option>
              ))}
            </select>
          </div>

          {/* Calidad de Lead */}
          <div>
            <select
              value={selectedLeadQuality}
              onChange={(e) => setSelectedLeadQuality(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F172A] border border-[#27354D] text-white text-xs sm:text-sm focus:outline-none focus:border-blue-500 cursor-pointer"
            >
              <option value="todos">🎯 Calidad: Todos ({businesses.length})</option>
              <option value="aptos_sin_web">✨ PyMEs sin web + celular ({metrics.qualifiedNoWeb})</option>
              <option value="aptos">✅ PyMEs con celular ({metrics.qualifiedTotal})</option>
              <option value="movil">📱 Solo celular móvil</option>
              <option value="descartables">⚠️ Fijos o Cadenas ({metrics.invalidOrChain})</option>
            </select>
          </div>

          {/* Plan */}
          <div>
            <select
              value={selectedPlan}
              onChange={(e) => setSelectedPlan(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F172A] border border-[#27354D] text-white text-xs sm:text-sm focus:outline-none focus:border-blue-500 cursor-pointer"
            >
              <option value="all">🌐 Todos los Planes ({businesses.length})</option>
              <option value="free">🎯 Solo Gratuitos ({metrics.free})</option>
              <option value="premium">⭐ Solo Pro / VIP ({metrics.paid})</option>
            </select>
          </div>
        </div>
      </div>

      {/* Businesses Grid */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <span>{dailyBatchOnly ? 'Tanda Diaria Segura' : 'Comercios Listados'}</span>
            <span className="text-sm font-semibold px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30">
              {filteredBusinesses.length} resultados
            </span>
          </h2>
          {dailyBatchOnly && (
            <span className="text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 rounded-full">
              Filtra automáticamente teléfonos fijos y cadenas grandes, priorizando PyMEs sin sitio web propio.
            </span>
          )}
        </div>

        {loading ? (
          <div className="py-20 text-center text-amber-400 font-bold animate-pulse">
            Cargando comercios de Supabase...
          </div>
        ) : filteredBusinesses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredBusinesses.map((b) => {
              const rawContactPhone = b.whatsappNumber || b.phone;
              const waNumber = formatWhatsAppNumber(rawContactPhone);
              const hasValidMobileWa = isParaguayMobileWhatsApp(rawContactPhone);
              const isChain = isLikelyChainOrLargeEntity(b);
              const representativeAvatar = getRepresentativeImage(b);
              const message = getMarketingMessage(b);
              const isPaid = isPaidPlan(b.plan);
              const isExpired = Boolean(isPaid && b.expires_at && new Date() > new Date(b.expires_at));
              const expiresLabel = b.expires_at
                ? new Date(b.expires_at).toLocaleDateString('es-PY', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                  })
                : null;
              const crmStatus = getEffectiveCrmStatus(b);
              const statusMeta = CRM_STATUS_MAP[crmStatus] || CRM_STATUSES[0];
              const dueFollowUp = isFollowUpDue(b);
              const isSaving = savingId === b.id;

              return (
                <div
                  key={b.id}
                  className={`glass-panel p-5 rounded-2xl flex flex-col justify-between h-full space-y-4 transition-all hover:border-blue-500/50 ${
                    isPaid
                      ? 'border-amber-500/40 bg-amber-500/5'
                      : dueFollowUp
                        ? 'border-rose-500/40 bg-rose-500/5'
                        : ''
                  }`}
                >
                  <div className="space-y-3">
                    {/* Top row: avatar + title + plan */}
                    <div className="flex items-start gap-3">
                      <img
                        src={representativeAvatar}
                        alt={b.name}
                        className="w-12 h-12 rounded-full object-cover border-2 border-[#27354D] shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <h3 className="text-sm sm:text-base font-bold text-white leading-tight truncate">
                            {b.name}
                          </h3>
                          {isPaid && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded font-black bg-amber-400 text-slate-950 uppercase shrink-0">
                              {b.plan === 'pro_trimestral' ? 'PRO 3M' : b.plan}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 mt-1">
                          <span className="text-[10px] bg-blue-500/20 text-blue-300 border border-blue-500/30 px-2 py-0.5 rounded font-semibold">
                            {b.niche || b.category}
                          </span>
                          <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded font-medium">
                            {b.cityName || b.city}
                          </span>
                          {isExpired ? (
                            <span className="text-[10px] bg-red-500/20 text-red-300 border border-red-500/40 px-2 py-0.5 rounded font-bold">
                              ⚠️ Vencido ({expiresLabel})
                            </span>
                          ) : b.isVerified ? (
                            <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-2 py-0.5 rounded font-bold">
                              ✅ Verificado{expiresLabel ? ` (${expiresLabel})` : ''}
                            </span>
                          ) : null}
                          {!hasValidMobileWa && (
                            <span className="text-[10px] bg-rose-500/20 text-rose-300 border border-rose-500/40 px-2 py-0.5 rounded font-bold">
                              ⚠️ Tel. fijo / no WA
                            </span>
                          )}
                          {isChain && (
                            <span className="text-[10px] bg-zinc-700/80 text-zinc-200 border border-zinc-600 px-2 py-0.5 rounded font-semibold">
                              🏢 Cadena / Grande
                            </span>
                          )}
                          {b.website ? (
                            <span className="text-[10px] bg-slate-800 text-slate-300 border border-slate-700 px-2 py-0.5 rounded font-medium">
                              🌐 Ya tiene web
                            </span>
                          ) : (
                            <span className="text-[10px] bg-emerald-950/80 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded font-semibold">
                              ✨ Sin web
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* CRM Status & Follow-up strip */}
                    <div className="p-2.5 rounded-xl bg-[#0B1120] border border-[#27354D] space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <label htmlFor={`crm-status-${b.id}`} className="text-[10px] uppercase font-bold text-slate-400">
                          Estado CRM
                        </label>
                        <select
                          id={`crm-status-${b.id}`}
                          value={crmStatus}
                          disabled={isSaving}
                          onChange={(e) => {
                            const next = e.target.value;
                            updateBusinessCrm(
                              b,
                              {
                                crm_status: next,
                                ...(next === 'cliente_pro' || next === 'no_interesado'
                                  ? { follow_up_at: null }
                                  : {}),
                              },
                              `Estado actualizado a "${CRM_STATUS_MAP[next]?.short || next}"`
                            );
                          }}
                          className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border cursor-pointer focus:outline-none ${statusMeta.badgeClass}`}
                        >
                          {CRM_STATUSES.map((st) => (
                            <option key={st.id} value={st.id} className="bg-[#0F172A] text-white">
                              {st.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px] text-slate-400">
                        <span>
                          {b.last_contacted_at
                            ? `Últ. contacto: ${formatShortDate(b.last_contacted_at)}${b.contact_count ? ` (${b.contact_count}x)` : ''}`
                            : 'Nunca contactado'}
                        </span>
                        {b.follow_up_at && (
                          <span
                            className={`px-2 py-0.5 rounded font-bold ${
                              dueFollowUp
                                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                                : 'bg-slate-800 text-slate-300'
                            }`}
                          >
                            {dueFollowUp ? '🔔 Hoy: ' : '⏰ Seg.: '}
                            {formatShortDate(b.follow_up_at)}
                          </span>
                        )}
                      </div>

                      {b.crm_notes && openNotesId !== b.id && (
                        <p className="text-[11px] text-amber-200/90 bg-amber-500/10 border border-amber-500/20 rounded-lg px-2.5 py-1.5 line-clamp-2">
                          📝 {b.crm_notes}
                        </p>
                      )}
                    </div>

                    {/* Contact info + metrics */}
                    <div className="space-y-1 text-xs text-slate-300">
                      <p className="flex items-center gap-2">
                        <MapPinIcon className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                        <span className="truncate">
                          {b.cityName || b.city} - {b.address || 'Sin dirección'}
                        </span>
                      </p>
                      <p className="flex items-center gap-2 font-mono">
                        <PhoneIcon className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                        <span>{b.whatsappNumber || b.phone || 'Sin teléfono'}</span>
                      </p>
                      <div className="flex items-center gap-2 pt-1">
                        <span className="text-[11px] bg-slate-800/80 border border-[#27354D] text-slate-300 px-2 py-0.5 rounded font-semibold">
                          👁️ {b.profile_views || 0} visitas
                        </span>
                        <span className="text-[11px] bg-emerald-950/60 border border-emerald-500/30 text-emerald-300 px-2 py-0.5 rounded font-semibold">
                          💬 {b.whatsapp_clicks || 0} clics WA
                        </span>
                      </div>
                    </div>

                    {/* Expandable Notes Box */}
                    {openNotesId === b.id && (
                      <div className="p-3 rounded-xl bg-[#0B1120] border border-blue-500/40 space-y-2">
                        <textarea
                          rows={2}
                          placeholder="Ej: Pidió info, volver a escribir el viernes..."
                          value={noteDraft}
                          onChange={(e) => setNoteDraft(e.target.value)}
                          className="w-full px-2.5 py-2 rounded-lg bg-[#0F172A] border border-[#27354D] text-xs text-white focus:outline-none focus:border-blue-500"
                        />
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setOpenNotesId(null)}
                            className="text-[11px] text-slate-400 hover:text-white px-2 py-1 cursor-pointer"
                          >
                            Cancelar
                          </button>
                          <button
                            type="button"
                            disabled={isSaving}
                            onClick={() => {
                              updateBusinessCrm(b, { crm_notes: noteDraft.trim() }, 'Nota guardada');
                              setOpenNotesId(null);
                            }}
                            className="text-[11px] font-bold bg-blue-600 hover:bg-blue-500 text-white px-3 py-1 rounded-lg cursor-pointer"
                          >
                            Guardar nota
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Expandable Quick Plan Activation Box */}
                    {openPlanMenuId === b.id && (
                      <div className="p-3 rounded-xl bg-[#0B1120] border border-amber-500/40 space-y-2">
                        <p className="text-[11px] font-bold text-amber-300">Activar / Cambiar Plan en 1 clic:</p>
                        <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                          <button
                            type="button"
                            onClick={() => handleActivatePlan(b, 'pro')}
                            className="py-1.5 px-2 rounded-lg bg-blue-600/20 hover:bg-blue-600/35 border border-blue-500/40 text-blue-200 font-bold cursor-pointer"
                          >
                            Pro 1 Mes (Gs. 67k)
                          </button>
                          <button
                            type="button"
                            onClick={() => handleActivatePlan(b, 'pro_trimestral')}
                            className="py-1.5 px-2 rounded-lg bg-amber-500/20 hover:bg-amber-500/35 border border-amber-500/40 text-amber-200 font-bold cursor-pointer"
                          >
                            Pro 3 Meses (Gs. 160k)
                          </button>
                          <button
                            type="button"
                            onClick={() => handleActivatePlan(b, 'premium')}
                            className="py-1.5 px-2 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-500/40 text-emerald-200 font-bold cursor-pointer"
                          >
                            VIP 1 Año (Gs. 560k)
                          </button>
                          <button
                            type="button"
                            onClick={() => handleActivatePlan(b, 'free')}
                            className="py-1.5 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-300 font-bold cursor-pointer"
                          >
                            Pasar a Gratis
                          </button>
                        </div>
                        <div className="flex items-center justify-between pt-1 border-t border-[#1E293B]">
                          <button
                            type="button"
                            onClick={() => {
                              setOpenPlanMenuId(null);
                              updateBusinessCrm(
                                b,
                                { isVerified: !b.isVerified },
                                !b.isVerified ? 'Insignia Verificada activada' : 'Insignia Verificada removida'
                              );
                            }}
                            className="text-[11px] font-semibold text-emerald-400 hover:underline cursor-pointer"
                          >
                            {b.isVerified ? 'Quitar verificación' : '✅ Solo verificar identidad'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setOpenPlanMenuId(null)}
                            className="text-[11px] text-slate-400 hover:text-white cursor-pointer"
                          >
                            Cerrar
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="space-y-2 pt-2 border-t border-[#1E293B]">
                    <div className="grid grid-cols-2 gap-1.5">
                      <a
                        href={getMiniWebPath(b)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-1.5 px-2 rounded-xl bg-[#151F32] hover:bg-[#1E293B] border border-[#27354D] text-blue-300 font-bold text-[11px] flex items-center justify-center gap-1 transition-colors"
                      >
                        <GlobeIcon className="w-3.5 h-3.5" />
                        <span>Ver Mini-Web</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => handleCopyMiniWebLink(b)}
                        className="py-1.5 px-2 rounded-xl bg-[#151F32] hover:bg-[#1E293B] border border-[#27354D] text-slate-200 font-bold text-[11px] flex items-center justify-center gap-1 transition-colors cursor-pointer"
                      >
                        <CopyIcon className="w-3.5 h-3.5 text-amber-400" />
                        <span>{copiedBusinessId === b.id ? '¡Copiado!' : 'Copiar Link'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setCatalogModalBusiness(b)}
                        className="py-1.5 px-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 font-bold text-[11px] flex items-center justify-center gap-1 transition-colors cursor-pointer"
                      >
                        <span>
                          🛒 Catálogo
                          {sanitizeCatalogItems(b.catalog).length > 0
                            ? ` (${sanitizeCatalogItems(b.catalog).length})`
                            : ''}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setQrModalBusiness(b)}
                        className="py-1.5 px-2 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 border border-purple-500/35 text-purple-200 font-bold text-[11px] flex items-center justify-center gap-1 transition-colors cursor-pointer"
                      >
                        <span>📱 Afiche QR</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (openNotesId === b.id) {
                            setOpenNotesId(null);
                          } else {
                            setOpenNotesId(b.id);
                            setNoteDraft(b.crm_notes || '');
                          }
                        }}
                        className="py-1.5 px-2 rounded-xl bg-[#151F32] hover:bg-[#1E293B] border border-[#27354D] text-slate-200 font-bold text-[11px] flex items-center justify-center gap-1 transition-colors cursor-pointer"
                      >
                        <span>📝 {b.crm_notes ? 'Editar Nota' : 'Nota'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setOpenPlanMenuId(openPlanMenuId === b.id ? null : b.id)}
                        className="py-1.5 px-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 font-bold text-[11px] flex items-center justify-center gap-1 transition-colors cursor-pointer"
                      >
                        <span>⚡ Plan / VIP</span>
                      </button>
                    </div>

                    {hasValidMobileWa && waNumber ? (
                      <a
                        href={`https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => handleWhatsAppContactClick(b)}
                        className="w-full py-2.5 rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 hover:from-green-400 hover:to-emerald-400 transition-all shadow-lg shadow-green-500/20 cursor-pointer"
                      >
                        <WhatsAppIcon className="w-4 h-4" />
                        <span>Contactar por WhatsApp</span>
                      </a>
                    ) : rawContactPhone ? (
                      <a
                        href={`tel:${rawContactPhone}`}
                        className="w-full py-2.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-rose-500/30 text-rose-200 font-bold text-xs flex items-center justify-center gap-2 transition-colors"
                        title="Número fijo o no válido para WhatsApp — conviene llamar o buscar su Instagram"
                      >
                        <PhoneIcon className="w-4 h-4 text-rose-400" />
                        <span>Línea fija (llamar / buscar IG)</span>
                      </a>
                    ) : (
                      <div className="w-full py-2.5 rounded-xl bg-slate-800 text-slate-500 font-bold text-xs text-center">
                        Sin número de contacto
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="col-span-full py-16 text-center text-slate-400 bg-[#151F32]/50 rounded-2xl border border-[#27354D]">
            <p className="text-lg font-bold text-white mb-1">
              No se encontraron comercios con los filtros seleccionados.
            </p>
            <p className="text-sm text-slate-400">
              Probá cambiando el estado CRM, el rubro, la ciudad o limpiando la búsqueda.
            </p>
          </div>
        )}
      </div>

      {/* Historial VIP / Clientes Pagos */}
      {premiumBusinessesList(businesses).length > 0 && (
        <div className="pt-10 border-t border-[#27354D]">
          <div className="mb-5">
            <h2 className="text-2xl font-bold text-white">Historial de Clientes VIP / Pro</h2>
            <p className="text-slate-400 mt-1 text-sm">
              Comercios con plan pago ({premiumBusinessesList(businesses).length} clientes).
            </p>
          </div>

          <div className="bg-[#151F32] rounded-2xl border border-[#27354D] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-300">
                <thead className="bg-[#1E293B] text-slate-400 uppercase text-xs">
                  <tr>
                    <th className="px-6 py-4 font-bold">Comercio</th>
                    <th className="px-6 py-4 font-bold">Rubro</th>
                    <th className="px-6 py-4 font-bold">Plan</th>
                    <th className="px-6 py-4 font-bold">Estado</th>
                    <th className="px-6 py-4 font-bold">Vencimiento</th>
                    <th className="px-6 py-4 font-bold">Contacto</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#27354D]">
                  {premiumBusinessesList(businesses).map((b) => (
                    <tr key={b.id} className="hover:bg-[#1E293B]/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={getRepresentativeImage(b)}
                            alt={b.name}
                            className="w-9 h-9 rounded-full object-cover border border-[#27354D]"
                          />
                          <div>
                            <p className="text-white font-bold">{b.name}</p>
                            <p className="text-xs text-slate-500">{b.cityName || b.city}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-xs font-semibold text-slate-300">
                        {b.niche || b.category}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2 py-1 rounded text-xs font-bold uppercase ${
                            b.plan === 'premium'
                              ? 'bg-amber-500/20 text-amber-400'
                              : 'bg-blue-500/20 text-blue-400'
                          }`}
                        >
                          {b.plan}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {b.expires_at && new Date() > new Date(b.expires_at) ? (
                          <span className="px-2 py-1 rounded text-xs font-bold bg-red-500/20 text-red-300 border border-red-500/30 whitespace-nowrap">
                            ⚠️ Vencido
                          </span>
                        ) : b.isVerified ? (
                          <span className="px-2 py-1 rounded text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 whitespace-nowrap">
                            ✅ Verificado
                          </span>
                        ) : (
                          <span className="px-2 py-1 rounded text-xs font-bold bg-orange-500/20 text-orange-300 border border-orange-500/30 whitespace-nowrap">
                            ⏳ Pendiente
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-slate-400 text-xs">
                        {b.expires_at
                          ? new Date(b.expires_at).toLocaleDateString('es-PY', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                            })
                          : 'Sin fecha'}
                      </td>
                      <td className="px-6 py-4">
                        <a
                          href={`https://wa.me/${formatWhatsAppNumber(b.whatsappNumber || b.phone)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-green-400 hover:text-green-300 flex items-center gap-1 font-semibold text-xs"
                        >
                          <WhatsAppIcon className="w-4 h-4" /> WhatsApp
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
      {/* Modales de Editor de Catálogo y Afiche QR */}
      <AdminCatalogModal
        business={catalogModalBusiness}
        onClose={() => setCatalogModalBusiness(null)}
        onSaveCatalog={handleSaveCatalog}
        saving={Boolean(catalogModalBusiness && savingId === catalogModalBusiness.id)}
      />

      {qrModalBusiness && (
        <QrPosterModal
          isOpen={Boolean(qrModalBusiness)}
          onClose={() => setQrModalBusiness(null)}
          displayName={getHumanBusinessName(qrModalBusiness.name)}
          cityName={qrModalBusiness.cityName || qrModalBusiness.city || 'Paraguay'}
          niche={qrModalBusiness.niche || qrModalBusiness.category}
          url={getMiniWebUrl(qrModalBusiness)}
          hasCatalog={sanitizeCatalogItems(qrModalBusiness.catalog).length > 0}
        />
      )}
    </div>
  );
}

function premiumBusinessesList(businesses) {
  return businesses.filter((b) => isPaidPlan(b.plan));
}
