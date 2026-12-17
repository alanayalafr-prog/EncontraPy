'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { supabase } from '@/config/supabase';
import {
  WhatsAppIcon,
  MapPinIcon,
  PhoneIcon,
  ClockIcon,
  StarIcon,
  ShieldCheckIcon,
  InstagramIcon,
  FacebookIcon,
  GlobeIcon,
  ImageIcon,
  SparklesIcon,
  ShareIcon,
  CheckIcon,
  CrownIcon,
} from './Icons';
import { formatWhatsAppNumber, getBusinessWhatsAppMessage } from '../utils/phoneUtils';
import {
  isOpenNow,
  getRepresentativeImage,
  formatLocalReviewsRating,
  getTrustStatus,
  getDistinctZone,
  formatWorkingHoursSchedule,
} from '../utils/businessUtils';
import { trackWhatsAppClick, trackProfileView } from '../utils/analyticsUtils';
import { getHumanBusinessName, getMiniWebUrl } from '../utils/slugUtils';
import { getCleanBusinessDescription, isOptimizableImageUrl } from '../utils/seoData';
import { sanitizeCatalogItems } from '../utils/catalogUtils';
import CatalogOrderSection from './CatalogOrderSection';
import QrPosterModal from './QrPosterModal';

const SUPPORT_WHATSAPP = '595984043197';

export default function MiniWebClient({
  business,
  reviews = [],
  categoryLabel = 'Comercios',
  categoryHref = '/',
  cityHref = null,
  isSample: initialIsSample = false,
  isCatalogDemo: initialIsCatalogDemo = false,
}) {
  const defaultPhoto = getRepresentativeImage(business);
  const [activeImage, setActiveImage] = useState(defaultPhoto);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [lightboxZoomed, setLightboxZoomed] = useState(false);
  const [isSample, setIsSample] = useState(initialIsSample);
  const [isCatalogDemo, setIsCatalogDemo] = useState(initialIsCatalogDemo);
  const [copiedLink, setCopiedLink] = useState(false);
  const [savedContact, setSavedContact] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const [showReviewsForm, setShowReviewsForm] = useState(false);
  const [reviewName, setReviewName] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [localReviews, setLocalReviews] = useState(reviews);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const sampleFromQuery =
        params.get('muestra') === '1' ||
        params.get('muestra') === 'true' ||
        params.get('preview') === '1';
      const catalogDemoFromQuery =
        params.get('catalogo') === 'demo' ||
        params.get('catalogo') === '1' ||
        sampleFromQuery;
      if (sampleFromQuery) setIsSample(true);
      if (catalogDemoFromQuery) setIsCatalogDemo(true);
    }
  }, []);

  useEffect(() => {
    if (business?.id) {
      trackProfileView(business.id);
    }
  }, [business?.id]);

  if (!business) return null;

  const displayName = getHumanBusinessName(business.name);
  const cleanDescription = getCleanBusinessDescription(business);
  const cleanMiniWebUrl = getMiniWebUrl(business);
  const waNumber = formatWhatsAppNumber(business.whatsappNumber || business.phone);
  const defaultMessage = getBusinessWhatsAppMessage(business);
  const waUrl = waNumber
    ? `https://wa.me/${waNumber}?text=${encodeURIComponent(defaultMessage)}`
    : null;
  const mapsUrl =
    business.googleMapsUrl ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${displayName} ${business.address || ''} ${business.cityName || ''} Paraguay`
    )}`;

  const trust = getTrustStatus(business);
  const ratingInfo = formatLocalReviewsRating(localReviews);
  const { isOpen, label: openStatusLabel } = isOpenNow(business.workingHours);
  const distinctZone = getDistinctZone(business);
  const formattedHours = formatWorkingHoursSchedule(business.workingHours);
  const hasRealCatalog = sanitizeCatalogItems(business.catalog).length > 0;

  const isPremium = trust.type === 'destacado';
  const isVerified = trust.type === 'verificado' || isPremium;

  const galleryImages =
    Array.isArray(business.gallery) && business.gallery.length > 0
      ? business.gallery
      : [defaultPhoto];

  const openLightbox = (idx) => {
    const safeIdx = Math.max(0, Math.min(galleryImages.length - 1, idx));
    setActiveImage(galleryImages[safeIdx]);
    setLightboxZoomed(false);
    setLightboxIndex(safeIdx);
  };

  const closeLightbox = () => {
    setLightboxIndex(null);
    setLightboxZoomed(false);
  };

  const stepLightbox = (delta) => {
    setLightboxIndex((prev) => {
      if (prev === null) return null;
      const next = (prev + delta + galleryImages.length) % galleryImages.length;
      setActiveImage(galleryImages[next]);
      setLightboxZoomed(false);
      return next;
    });
  };

  useEffect(() => {
    if (lightboxIndex === null) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowRight' && galleryImages.length > 1) stepLightbox(1);
      else if (e.key === 'ArrowLeft' && galleryImages.length > 1) stepLightbox(-1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, galleryImages.length]);

  const tags = Array.isArray(business.tags)
    ? business.tags.filter((t) => typeof t === 'string' && t.trim().length > 1).slice(0, 8)
    : [];

  const handleShare = async () => {
    const shareUrl = cleanMiniWebUrl;
    const shareData = {
      title: displayName,
      text: `${displayName} (${business.cityName || 'Paraguay'}) — Horarios, ubicación y WhatsApp:`,
      url: shareUrl,
    };

    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch (err) {
        if (err.name === 'AbortError') return;
      }
    }

    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const handleSaveContact = () => {
    const tel = business.phone || (waNumber ? `+${waNumber}` : '');
    const vcardLines = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `FN:${displayName}`,
      `ORG:${displayName}`,
      tel ? `TEL;TYPE=CELL,VOICE:${tel}` : '',
      business.address
        ? `ADR;TYPE=WORK:;;${business.address};${business.cityName || ''};;Paraguay`
        : '',
      `URL:${cleanMiniWebUrl}`,
      business.niche ? `NOTE:${business.niche} - ${business.workingHours || ''}` : '',
      'END:VCARD',
    ].filter(Boolean);

    const blob = new Blob([vcardLines.join('\r\n')], { type: 'text/vcard;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${displayName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.vcf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setSavedContact(true);
    setTimeout(() => setSavedContact(false), 2500);
  };

  const handleActivateOwnerPlan = () => {
    const msg = `Hola DirectorioPY! Vi la muestra de la Mini-Web de "${displayName}" (${cleanMiniWebUrl}) y quiero activarla completa con nuestro logo, catálogo de pedidos a WhatsApp y fotos.`;
    window.open(
      `https://wa.me/${SUPPORT_WHATSAPP}?text=${encodeURIComponent(msg)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const reportUrl = `https://wa.me/${SUPPORT_WHATSAPP}?text=${encodeURIComponent(
    `Hola DirectorioPY, quiero reportar un error o sugerir una corrección en la ficha de "${displayName}" (${cleanMiniWebUrl}).`
  )}`;

  const claimUrl = `https://wa.me/${SUPPORT_WHATSAPP}?text=${encodeURIComponent(
    `Hola DirectorioPY, soy titular de "${displayName}" (${cleanMiniWebUrl}) y quiero reclamar o actualizar mi ficha y solicitar verificación.`
  )}`;

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setReviewError('');
    const trimmedName = reviewName.trim();
    const trimmedComment = reviewComment.trim();
    if (trimmedName.length < 2 || trimmedComment.length < 8) {
      setReviewError('Escribí tu nombre y un comentario breve (al menos 8 caracteres).');
      return;
    }

    const storageKey = `dpy_review_${business.id}`;
    if (typeof window !== 'undefined' && window.localStorage.getItem(storageKey)) {
      setReviewError('Ya enviaste una opinión reciente para este comercio desde este dispositivo.');
      return;
    }

    setIsSubmittingReview(true);
    try {
      const payload = {
        business_id: business.id,
        user_name: trimmedName,
        rating: reviewRating,
        comment: trimmedComment,
      };
      const { data, error } = await supabase.from('reviews').insert([payload]).select();
      if (error) throw error;
      const inserted = data?.[0] || { ...payload, id: Date.now() };
      setLocalReviews((prev) => [inserted, ...prev]);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(storageKey, String(Date.now()));
      }
      setReviewSuccess(true);
      setReviewName('');
      setReviewComment('');
    } catch (err) {
      console.error('Error enviando reseña:', err);
      setReviewError('No pudimos publicar tu opinión en este momento. Intentá más tarde.');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#060B14] text-slate-100 pb-28 sm:pb-12">
      {/* Banner superior SOLO cuando se abre como enlace de muestra (?muestra=1) */}
      {isSample && (
        <div className="sticky top-0 z-40 bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-400 text-slate-950 px-4 py-2.5 shadow-lg">
          <div className="max-w-lg mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
            <div className="text-xs font-extrabold leading-tight flex items-center gap-1.5">
              <SparklesIcon className="w-4 h-4 shrink-0" />
              <span>Vista previa de tu Mini-Web lista para tu Instagram y WhatsApp</span>
            </div>
            <button
              onClick={handleActivateOwnerPlan}
              className="px-3.5 py-1.5 rounded-full bg-slate-950 text-amber-300 hover:bg-slate-900 text-[11px] font-black uppercase tracking-wide shrink-0 cursor-pointer transition-transform active:scale-95"
            >
              Personalizar con mis fotos →
            </button>
          </div>
        </div>
      )}

      {/* Contenedor principal centrado estilo Mini-Web / Link-in-Bio */}
      <main className="max-w-lg mx-auto pt-3 sm:pt-5 sm:px-4">
        {/* Breadcrumb semántico discreto para SEO y navegación */}
        <nav aria-label="Ruta de navegación" className="px-4 sm:px-1 pb-2.5 text-[11px] text-slate-400">
          <ol className="flex items-center gap-1.5 overflow-x-auto whitespace-nowrap scrollbar-none">
            <li>
              <Link href="/" className="hover:text-amber-400 transition-colors font-semibold">
                Inicio
              </Link>
            </li>
            <li aria-hidden="true">›</li>
            <li>
              <Link href={categoryHref} className="hover:text-amber-400 transition-colors">
                {categoryLabel}
              </Link>
            </li>
            {cityHref && business.cityName && (
              <>
                <li aria-hidden="true">›</li>
                <li>
                  <Link href={cityHref} className="hover:text-amber-400 transition-colors">
                    {business.cityName}
                  </Link>
                </li>
              </>
            )}
            <li aria-hidden="true">›</li>
            <li aria-current="page" className="text-slate-300 truncate max-w-[160px]">
              {displayName}
            </li>
          </ol>
        </nav>

        <div className="bg-[#0B1120] sm:rounded-3xl sm:border sm:border-[#27354D] sm:shadow-2xl overflow-hidden">
          {/* 1. PORTADA + IDENTIDAD */}
          <div className="relative h-56 sm:h-64 w-full bg-slate-900 overflow-hidden">
            <button
              type="button"
              onClick={() => openLightbox(Math.max(0, galleryImages.indexOf(activeImage)))}
              aria-label={`Ampliar foto de ${displayName}`}
              className="absolute inset-0 w-full h-full cursor-zoom-in block"
            >
              <Image
                src={activeImage}
                alt={`${displayName} — ${categoryLabel} en ${business.cityName || 'Paraguay'}`}
                fill
                preload={true}
                sizes="(max-width: 640px) 100vw, 512px"
                className="object-cover"
                unoptimized={!isOptimizableImageUrl(activeImage)}
              />
            </button>
            <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-[#0B1120] via-[#0B1120]/45 to-black/25" />

            <button
              onClick={handleShare}
              className="absolute top-3.5 right-3.5 z-20 px-3 py-1.5 rounded-full bg-black/60 hover:bg-black/80 backdrop-blur-md text-white text-xs font-semibold border border-white/15 flex items-center gap-1.5 cursor-pointer transition-colors"
              aria-label="Compartir página"
            >
              {copiedLink ? (
                <>
                  <CheckIcon className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-300">¡Link copiado!</span>
                </>
              ) : (
                <>
                  <ShareIcon className="w-3.5 h-3.5" />
                  <span>Compartir</span>
                </>
              )}
            </button>

            <div className="absolute top-3.5 left-3.5 z-20">
              {isOpen ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/90 border border-emerald-500/40 text-emerald-300 text-[11px] font-bold backdrop-blur-md shadow">
                  <span className="pulse-green-dot" />
                  <span>{openStatusLabel}</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900/90 border border-slate-700 text-slate-300 text-[11px] font-semibold backdrop-blur-md">
                  <span className="w-2 h-2 rounded-full bg-slate-400" />
                  <span>{openStatusLabel}</span>
                </span>
              )}
            </div>
          </div>

          {/* Bloque de Identidad */}
          <div className="px-5 -mt-10 relative z-20 text-center space-y-2.5">
            <div className="inline-flex flex-wrap items-center justify-center gap-1.5">
              <Link
                href={categoryHref}
                className="px-3 py-0.5 rounded-full bg-blue-600/90 hover:bg-blue-500 text-white text-[11px] font-bold shadow transition-colors"
              >
                {business.niche || categoryLabel}
              </Link>
              {isVerified && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-950/90 border border-emerald-500/40 text-emerald-400 text-[11px] font-bold">
                  <ShieldCheckIcon className="w-3.5 h-3.5" />
                  <span>Verificado</span>
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight leading-tight">
              {displayName}
            </h1>

            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1">
                <MapPinIcon className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                {cityHref ? (
                  <Link href={cityHref} className="font-semibold hover:text-amber-400 transition-colors">
                    {business.cityName || 'Paraguay'}
                  </Link>
                ) : (
                  <span className="font-semibold">{business.cityName || 'Paraguay'}</span>
                )}
                {distinctZone && <span className="text-slate-400">• {distinctZone}</span>}
              </span>

              {ratingInfo.hasReviews && (
                <span className="inline-flex items-center gap-1 font-bold text-amber-400">
                  <StarIcon className="w-3.5 h-3.5" />
                  <span>{ratingInfo.rating}</span>
                  <span className="text-slate-400 font-normal">({ratingInfo.reviewsCount})</span>
                </span>
              )}
            </div>
          </div>

          {/* 2. BOTONES PRINCIPALES (THUMB-FRIENDLY) */}
          <div className="px-5 pt-6 space-y-3">
            {waUrl && (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackWhatsAppClick(business.id)}
                className="btn-whatsapp-official w-full py-4 px-5 text-base font-extrabold rounded-2xl flex items-center justify-center gap-2.5 shadow-lg shadow-emerald-500/30 hover:scale-[1.01] transition-all"
              >
                <WhatsAppIcon className="w-5 h-5 shrink-0" />
                <span>Escribir por WhatsApp</span>
              </a>
            )}

            <div className="grid grid-cols-4 gap-2">
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center justify-center gap-1.5 py-3 px-1.5 rounded-2xl bg-[#151F32] hover:bg-[#1C2942] border border-[#27354D] text-slate-200 transition-colors"
              >
                <MapPinIcon className="w-5 h-5 text-amber-400" />
                <span className="text-[10px] sm:text-[11px] font-bold">Mapa</span>
              </a>

              {business.phone || waNumber ? (
                <a
                  href={`tel:${business.phone || `+${waNumber}`}`}
                  className="flex flex-col items-center justify-center gap-1.5 py-3 px-1.5 rounded-2xl bg-[#151F32] hover:bg-[#1C2942] border border-[#27354D] text-slate-200 transition-colors"
                >
                  <PhoneIcon className="w-5 h-5 text-blue-400" />
                  <span className="text-[10px] sm:text-[11px] font-bold">Llamar</span>
                </a>
              ) : (
                <button
                  onClick={handleShare}
                  className="flex flex-col items-center justify-center gap-1.5 py-3 px-1.5 rounded-2xl bg-[#151F32] hover:bg-[#1C2942] border border-[#27354D] text-slate-200 transition-colors cursor-pointer"
                >
                  <ShareIcon className="w-5 h-5 text-blue-400" />
                  <span className="text-[10px] sm:text-[11px] font-bold">Compartir</span>
                </button>
              )}

              <button
                onClick={handleSaveContact}
                className="flex flex-col items-center justify-center gap-1.5 py-3 px-1.5 rounded-2xl bg-[#151F32] hover:bg-[#1C2942] border border-[#27354D] text-slate-200 transition-colors cursor-pointer"
              >
                {savedContact ? (
                  <>
                    <CheckIcon className="w-5 h-5 text-emerald-400" />
                    <span className="text-[10px] sm:text-[11px] font-bold text-emerald-300">Guardado</span>
                  </>
                ) : (
                  <>
                    <SparklesIcon className="w-5 h-5 text-emerald-400" />
                    <span className="text-[10px] sm:text-[11px] font-bold">Agendar</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setShowQrModal(true)}
                className="flex flex-col items-center justify-center gap-1.5 py-3 px-1.5 rounded-2xl bg-[#151F32] hover:bg-[#1C2942] border border-[#27354D] text-slate-200 transition-colors cursor-pointer"
              >
                <svg
                  className="w-5 h-5 text-purple-400"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="3" width="7" height="7" rx="1" />
                  <rect x="14" y="3" width="7" height="7" rx="1" />
                  <rect x="3" y="14" width="7" height="7" rx="1" />
                  <path d="M14 14h3v3h-3zM18 18h3v3h-3zM14 20h1M20 14h1" />
                </svg>
                <span className="text-[10px] sm:text-[11px] font-bold">Código QR</span>
              </button>
            </div>
          </div>

          {/* 3. BLOQUES DE INFORMACIÓN */}
          <div className="px-5 py-6 space-y-4">
            {/* Catálogo / Menú Digital con carrito directo a WhatsApp */}
            <CatalogOrderSection
              business={business}
              displayName={displayName}
              waNumber={waNumber}
              isCatalogDemo={isCatalogDemo || isSample}
              onRequestActivateCatalog={handleActivateOwnerPlan}
            />
            {/* Horarios */}
            <div className="p-4 rounded-2xl bg-[#151F32] border border-[#27354D] space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-[11px] font-bold uppercase tracking-wider text-blue-400 flex items-center gap-1.5">
                  <ClockIcon className="w-4 h-4" />
                  <span>Horarios de Atención</span>
                </h2>
                <span className={`text-[11px] font-bold ${isOpen ? 'text-emerald-400' : 'text-slate-400'}`}>
                  {openStatusLabel}
                </span>
              </div>
              {formattedHours ? (
                <ul className="space-y-1.5 text-xs sm:text-sm">
                  {formattedHours.map((row, idx) => (
                    <li
                      key={idx}
                      className={`flex items-center justify-between gap-3 px-2.5 py-1.5 rounded-xl ${
                        row.isToday
                          ? 'bg-blue-500/10 border border-blue-500/30 text-white font-bold'
                          : 'bg-[#0B1120]/60 text-slate-300'
                      }`}
                    >
                      <span className="flex items-center gap-1.5">
                        <span>{row.dayLabel}</span>
                        {row.isToday && (
                          <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300">
                            Hoy
                          </span>
                        )}
                      </span>
                      <span className={row.isClosed ? 'text-slate-500 font-medium' : 'text-slate-100 font-semibold'}>
                        {row.hoursLabel}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm font-semibold text-white leading-snug">
                  {business.workingHours || 'Consultar horarios directamente por WhatsApp'}
                </p>
              )}
            </div>

            {/* Sobre el comercio & Servicios */}
            <div className="p-4 rounded-2xl bg-[#151F32] border border-[#27354D] space-y-2.5">
              <h2 className="text-[11px] font-bold uppercase tracking-wider text-blue-400 flex items-center gap-1.5">
                <SparklesIcon className="w-4 h-4" />
                <span>Servicios e Información</span>
              </h2>
              <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">
                {cleanDescription}
              </p>
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {tags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-0.5 rounded-full bg-[#0B1120] border border-[#27354D] text-[11px] text-slate-300 font-medium capitalize"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Galería de Fotos */}
            {galleryImages.length > 1 && (
              <div className="p-4 rounded-2xl bg-[#151F32] border border-[#27354D] space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-[11px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4" />
                    <span>Galería ({galleryImages.length})</span>
                  </h2>
                  <span className="text-[10px] text-slate-400">Tocá para ampliar</span>
                </div>
                <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                  {galleryImages.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => openLightbox(idx)}
                      aria-label={`Ampliar foto ${idx + 1} de ${displayName}`}
                      className={`relative w-24 h-18 rounded-xl overflow-hidden shrink-0 border-2 transition-all cursor-zoom-in ${
                        activeImage === img
                          ? 'border-amber-400 scale-[1.03]'
                          : 'border-slate-700 opacity-85 hover:opacity-100'
                      }`}
                    >
                      <Image
                        src={img}
                        alt={`${displayName} foto ${idx + 1}`}
                        fill
                        sizes="96px"
                        className="object-cover"
                        unoptimized={!isOptimizableImageUrl(img)}
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Redes Sociales y Web */}
            {(business.instagram || business.facebook || business.website) && (
              <div className="space-y-2">
                {business.instagram && (
                  <a
                    href={`https://instagram.com/${business.instagram.replace(/^@/, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-pink-950/70 to-purple-950/70 hover:from-pink-900/80 hover:to-purple-900/80 border border-pink-500/35 text-pink-200 font-bold text-sm flex items-center justify-between transition-all"
                  >
                    <span className="flex items-center gap-2.5">
                      <InstagramIcon className="w-5 h-5 text-pink-400" />
                      <span>Instagram ({business.instagram})</span>
                    </span>
                    <span className="text-xs opacity-75">↗</span>
                  </a>
                )}

                {business.facebook && (
                  <a
                    href={
                      business.facebook.startsWith('http')
                        ? business.facebook
                        : `https://${business.facebook}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3.5 px-4 rounded-2xl bg-blue-950/60 hover:bg-blue-900/70 border border-blue-500/35 text-blue-200 font-bold text-sm flex items-center justify-between transition-all"
                  >
                    <span className="flex items-center gap-2.5">
                      <FacebookIcon className="w-5 h-5 text-blue-400" />
                      <span>Facebook</span>
                    </span>
                    <span className="text-xs opacity-75">↗</span>
                  </a>
                )}

                {business.website && (
                  <a
                    href={
                      business.website.startsWith('http')
                        ? business.website
                        : `https://${business.website}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3.5 px-4 rounded-2xl bg-emerald-950/50 hover:bg-emerald-900/60 border border-emerald-500/35 text-emerald-200 font-bold text-sm flex items-center justify-between transition-all"
                  >
                    <span className="flex items-center gap-2.5">
                      <GlobeIcon className="w-5 h-5 text-emerald-400" />
                      <span>Sitio Web Oficial</span>
                    </span>
                    <span className="text-xs opacity-75">↗</span>
                  </a>
                )}
              </div>
            )}

            {/* Ubicación y Mapa */}
            <div className="p-4 rounded-2xl bg-[#151F32] border border-[#27354D] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[11px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                  <MapPinIcon className="w-4 h-4" />
                  <span>Ubicación</span>
                </h2>
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-blue-400 hover:underline font-semibold"
                >
                  Abrir GPS ↗
                </a>
              </div>
              <p className="text-sm font-semibold text-white">
                {business.address || business.cityName || 'Paraguay'}
              </p>
              <div className="w-full h-48 rounded-xl overflow-hidden border border-[#27354D]">
                <iframe
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  loading="lazy"
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(
                    `${displayName} ${business.address || ''} ${business.cityName || 'Paraguay'}`
                  )}&output=embed`}
                  title={`Mapa de ${displayName}`}
                />
              </div>
            </div>

            {/* Opiniones */}
            <div className="p-4 rounded-2xl bg-[#151F32] border border-[#27354D] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[11px] font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
                  <StarIcon className="w-4 h-4 text-amber-400" />
                  <span>
                    {localReviews.length > 0
                      ? `Recomendaciones (${localReviews.length})`
                      : `¿Ya fuiste cliente de ${displayName}?`}
                  </span>
                </h2>
                <button
                  onClick={() => setShowReviewsForm((prev) => !prev)}
                  className="text-xs font-bold text-blue-400 hover:text-blue-300 cursor-pointer shrink-0"
                >
                  {showReviewsForm ? 'Cerrar' : '+ Recomendar'}
                </button>
              </div>

              {showReviewsForm && !reviewSuccess && (
                <form
                  onSubmit={handleSubmitReview}
                  className="p-3.5 rounded-xl bg-[#0B1120] border border-[#27354D] space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-300 font-semibold">Tu calificación:</span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewRating(star)}
                          className={`text-lg cursor-pointer ${
                            reviewRating >= star ? 'text-amber-400' : 'text-slate-600'
                          }`}
                          aria-label={`Calificar con ${star} estrellas`}
                        >
                          ★
                        </button>
                      ))}
                    </div>
                  </div>
                  <input
                    type="text"
                    required
                    minLength={2}
                    placeholder="Tu nombre"
                    value={reviewName}
                    onChange={(e) => setReviewName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#151F32] border border-[#27354D] text-xs text-white focus:border-blue-500 outline-none"
                  />
                  <textarea
                    rows={2}
                    required
                    minLength={8}
                    placeholder="Contá cómo fue tu experiencia..."
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#151F32] border border-[#27354D] text-xs text-white focus:border-blue-500 outline-none"
                  />
                  {reviewError && (
                    <p className="text-[11px] text-amber-300 font-medium">{reviewError}</p>
                  )}
                  <button
                    type="submit"
                    disabled={isSubmittingReview}
                    className="w-full py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                  >
                    {isSubmittingReview ? 'Enviando...' : 'Publicar opinión'}
                  </button>
                </form>
              )}

              {reviewSuccess && (
                <div className="p-3 rounded-xl bg-emerald-950/50 border border-emerald-500/30 text-emerald-300 text-xs text-center font-semibold">
                  ¡Gracias! Tu opinión fue registrada y está sujeta a moderación comunitaria.
                </div>
              )}

              {localReviews.length > 0 && (
                <div className="space-y-2">
                  {localReviews.slice(0, 5).map((r) => (
                    <div
                      key={r.id}
                      className="p-3 rounded-xl bg-[#0B1120] border border-[#27354D]/70 space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-200">{r.user_name}</span>
                        <span className="text-xs text-amber-400">
                          {'★'.repeat(r.rating)}
                          {'☆'.repeat(Math.max(0, 5 - r.rating))}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300">{r.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Reclamar ficha o reportar error (portado de la vista clásica) */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-1 pt-1 text-[11px] text-slate-400">
              {!isVerified ? (
                <a
                  href={claimUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-amber-400 hover:underline font-semibold"
                >
                  ¿Sos el dueño? Reclamá o verificá esta ficha →
                </a>
              ) : (
                <span className="text-emerald-400/90 font-medium">Ficha verificada en DirectorioPY</span>
              )}
              <a
                href={reportUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-400 hover:text-slate-200 underline"
              >
                Reportar error
              </a>
            </div>

            {/* Tarjeta de cierre SOLO en modo muestra (?muestra=1) */}
            {isSample && (
              <div className="p-5 rounded-2xl bg-gradient-to-br from-amber-500/15 via-[#151F32] to-blue-950/40 border border-amber-400/50 space-y-3 text-center">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 text-[11px] font-bold">
                  <CrownIcon className="w-3.5 h-3.5" />
                  <span>¿Sos el dueño de {displayName}?</span>
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">
                  Esta es una muestra gratuita de tu <strong>Mini-Web</strong> para poner en tu
                  bio de Instagram y compartir por WhatsApp. Podemos completarla hoy mismo con tu
                  logo real, fotos, redes y enlace limpio.
                </p>
                <button
                  onClick={handleActivateOwnerPlan}
                  className="w-full py-3 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs uppercase tracking-wide shadow-lg cursor-pointer transition-all"
                >
                  Quiero activar mi Mini-Web por WhatsApp →
                </button>
              </div>
            )}
          </div>

          {/* 4. PIE DISCRETO Y ENLAZADO HACIA LANDING B2B E INSTITUCIONALES */}
          <footer className="px-5 py-5 border-t border-[#27354D]/70 bg-[#080E1B] text-center space-y-2.5">
            <p className="text-[11px] text-slate-400">
              Mini-Web creada con{' '}
              <Link href="/" className="text-blue-400 hover:text-blue-300 font-bold hover:underline">
                DirectorioPY 🇵🇾
              </Link>
            </p>
            <div>
              <Link
                href="/publicar-comercio"
                className="inline-block text-[11px] font-semibold text-amber-300 hover:text-amber-200 transition-colors hover:underline"
              >
                ¿Tenés un negocio? Creá tu Mini-Web para Instagram y WhatsApp →
              </Link>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[10px] text-slate-500 pt-1">
              <Link href={categoryHref} className="hover:text-slate-300">
                {categoryLabel}
              </Link>
              {cityHref && business.cityName && (
                <>
                  <span>·</span>
                  <Link href={cityHref} className="hover:text-slate-300">
                    {business.cityName}
                  </Link>
                </>
              )}
              <span>·</span>
              <Link href="/contacto" className="hover:text-slate-300">
                Contacto
              </Link>
              <span>·</span>
              <Link href="/privacidad" className="hover:text-slate-300">
                Privacidad
              </Link>
              <span>·</span>
              <Link href="/terminos" className="hover:text-slate-300">
                Términos
              </Link>
            </div>
          </footer>
        </div>
      </main>

      {/* Barra fija inferior en celular para contacto en 1 toque */}
      {waUrl && (
        <div className="fixed bottom-0 left-0 right-0 sm:hidden z-40 bg-[#0B1120]/95 backdrop-blur-md border-t border-[#27354D] px-4 py-3 flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-white truncate">{displayName}</p>
            <p className="text-[10px] text-emerald-400 font-semibold truncate">
              {isOpen ? `● ${openStatusLabel}` : '● Respuesta por WhatsApp'}
            </p>
          </div>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackWhatsAppClick(business.id)}
            className="btn-whatsapp-official py-2.5 px-4 text-xs font-extrabold rounded-xl flex items-center gap-1.5 shrink-0"
          >
            <WhatsAppIcon className="w-4 h-4" />
            <span>WhatsApp</span>
          </a>
        </div>
      )}
      {/* Modal Lightbox para ampliar fotos y cartas de menú */}
      {lightboxIndex !== null && galleryImages[lightboxIndex] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Foto ampliada de ${displayName}`}
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-sm flex flex-col"
          onClick={closeLightbox}
        >
          {/* Barra superior */}
          <div
            className="flex items-center justify-between px-4 py-3 border-b border-white/10 shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="text-xs font-bold text-slate-200">
              {lightboxIndex + 1} / {galleryImages.length} · {displayName}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setLightboxZoomed((z) => !z)}
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-bold cursor-pointer transition-colors"
              >
                {lightboxZoomed ? 'Ajustar' : '🔍 Zoom 2x'}
              </button>
              <button
                type="button"
                onClick={closeLightbox}
                aria-label="Cerrar imagen ampliada"
                className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white text-base font-black flex items-center justify-center cursor-pointer transition-colors"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Contenedor central desplazable cuando está con zoom */}
          <div
            className={`relative flex-1 flex items-center justify-center p-3 sm:p-6 ${
              lightboxZoomed ? 'overflow-auto items-start justify-start' : 'overflow-hidden'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={galleryImages[lightboxIndex]}
              alt={`${displayName} foto ${lightboxIndex + 1}`}
              onClick={() => setLightboxZoomed((z) => !z)}
              className={`rounded-xl shadow-2xl transition-all select-none ${
                lightboxZoomed
                  ? 'w-[185vw] sm:w-[1400px] max-w-none h-auto cursor-zoom-out'
                  : 'max-h-full max-w-full object-contain cursor-zoom-in'
              }`}
            />

            {galleryImages.length > 1 && !lightboxZoomed && (
              <>
                <button
                  type="button"
                  onClick={() => stepLightbox(-1)}
                  aria-label="Foto anterior"
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/70 hover:bg-black/90 border border-white/20 text-white text-2xl font-bold flex items-center justify-center cursor-pointer"
                >
                  ‹
                </button>
                <button
                  type="button"
                  onClick={() => stepLightbox(1)}
                  aria-label="Foto siguiente"
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/70 hover:bg-black/90 border border-white/20 text-white text-2xl font-bold flex items-center justify-center cursor-pointer"
                >
                  ›
                </button>
              </>
            )}
          </div>

          {/* Miniaturas inferiores */}
          {galleryImages.length > 1 && (
            <div
              className="flex items-center justify-center gap-2 px-4 py-3 border-t border-white/10 shrink-0 overflow-x-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {galleryImages.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => openLightbox(idx)}
                  className={`relative w-14 h-14 rounded-lg overflow-hidden shrink-0 border-2 cursor-pointer transition-all ${
                    idx === lightboxIndex ? 'border-amber-400 scale-105' : 'border-white/20 opacity-60 hover:opacity-100'
                  }`}
                >
                  <img
                    src={img}
                    alt={`${displayName} miniatura ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modal de Afiche QR Imprimible */}
      <QrPosterModal
        isOpen={showQrModal}
        onClose={() => setShowQrModal(false)}
        displayName={displayName}
        cityName={business.cityName || 'Paraguay'}
        niche={business.niche || categoryLabel}
        url={cleanMiniWebUrl}
        hasCatalog={hasRealCatalog}
      />
    </div>
  );
}
