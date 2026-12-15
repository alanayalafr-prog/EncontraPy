'use client';

import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { XIcon, CheckIcon, CopyIcon, SparklesIcon } from './Icons';

function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 2) {
  const words = String(text || '').split(/\s+/);
  const lines = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);

  lines.forEach((line, idx) => {
    ctx.fillText(line, x, y + idx * lineHeight);
  });
  return y + lines.length * lineHeight;
}

export default function QrPosterModal({
  isOpen,
  onClose,
  displayName,
  cityName = 'Paraguay',
  niche = '',
  url,
  hasCatalog = false,
}) {
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [posterDataUrl, setPosterDataUrl] = useState('');
  const [copiedUrl, setCopiedUrl] = useState(false);

  useEffect(() => {
    if (!isOpen || !url) return;
    let cancelled = false;

    async function buildPoster() {
      try {
        const qrImgUrl = await QRCode.toDataURL(url, {
          width: 520,
          margin: 2,
          errorCorrectionLevel: 'H',
          color: {
            dark: '#0B1120',
            light: '#FFFFFF',
          },
        });
        if (cancelled) return;
        setQrDataUrl(qrImgUrl);

        // Construir afiche imprimible de alta resolución (900x1200) en canvas
        const canvas = document.createElement('canvas');
        canvas.width = 900;
        canvas.height = 1200;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Fondo blanco limpio apto para impresión
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, 900, 1200);

        // Borde sutil
        ctx.strokeStyle = '#E2E8F0';
        ctx.lineWidth = 6;
        ctx.strokeRect(24, 24, 852, 1152);

        // Cabecera azul oscuro
        ctx.fillStyle = '#0B1120';
        ctx.fillRect(24, 24, 852, 270);

        // Acento dorado inferior de cabecera
        ctx.fillStyle = '#F59E0B';
        ctx.fillRect(24, 286, 852, 8);

        // Etiqueta superior
        ctx.fillStyle = '#FBBF24';
        ctx.font = 'bold 24px system-ui, -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(
          (niche ? `${niche.toUpperCase()} · ${cityName.toUpperCase()}` : cityName.toUpperCase()).slice(0, 48),
          450,
          92
        );

        // Nombre del comercio
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '900 48px system-ui, -apple-system, sans-serif';
        drawWrappedText(ctx, displayName, 450, 165, 760, 56, 2);

        // QR centrado dentro de marco
        const qrImage = new window.Image();
        qrImage.onload = () => {
          if (cancelled) return;
          ctx.fillStyle = '#F8FAFC';
          ctx.fillRect(160, 345, 580, 580);
          ctx.strokeStyle = '#CBD5E1';
          ctx.lineWidth = 3;
          ctx.strokeRect(160, 345, 580, 580);

          ctx.drawImage(qrImage, 190, 375, 520, 520);

          // Llamado a la acción claro para el cliente físico
          ctx.fillStyle = '#0B1120';
          ctx.font = '800 32px system-ui, -apple-system, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(
            hasCatalog ? 'ESCANEÁ PARA VER EL CATÁLOGO' : 'ESCANEÁ CON TU CELULAR',
            450,
            995
          );

          ctx.fillStyle = '#334155';
          ctx.font = '600 24px system-ui, -apple-system, sans-serif';
          ctx.fillText(
            hasCatalog
              ? 'Horarios, ubicación y pedidos directo por WhatsApp'
              : 'Horarios, mapa GPS y contacto directo por WhatsApp',
            450,
            1038
          );

          // URL limpia
          ctx.fillStyle = '#1D4ED8';
          ctx.font = 'bold 21px ui-monospace, SFMono-Regular, monospace';
          const shortUrl = url.replace(/^https?:\/\/(www\.)?/, '');
          ctx.fillText(shortUrl.slice(0, 58), 450, 1098);

          // Pie discreto
          ctx.fillStyle = '#64748B';
          ctx.font = '600 18px system-ui, -apple-system, sans-serif';
          ctx.fillText('Mini-Web creada en DirectorioPY · Paraguay', 450, 1146);

          setPosterDataUrl(canvas.toDataURL('image/png'));
        };
        qrImage.src = qrImgUrl;
      } catch (err) {
        console.error('Error generando QR:', err);
      }
    }

    buildPoster();
    return () => {
      cancelled = true;
    };
  }, [isOpen, url, displayName, cityName, niche, hasCatalog]);

  if (!isOpen) return null;

  const safeFileSlug = String(displayName || 'comercio')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);

  const handleDownloadPoster = () => {
    const src = posterDataUrl || qrDataUrl;
    if (!src) return;
    const link = document.createElement('a');
    link.href = src;
    link.download = `afiche-qr-${safeFileSlug || 'miniweb'}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyUrl = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard && url) {
      navigator.clipboard.writeText(url);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl bg-[#0B1120] border border-[#27354D] p-5 sm:p-6 space-y-4 shadow-2xl relative max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar código QR"
          className="absolute top-4 right-4 p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer"
        >
          <XIcon className="w-4 h-4" />
        </button>

        <div className="space-y-1 pr-8">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-400">
            <SparklesIcon className="w-3.5 h-3.5" />
            <span>Código QR para Mostrador y Mesas</span>
          </div>
          <h3 className="text-lg font-black text-white leading-tight">{displayName}</h3>
          <p className="text-xs text-slate-400">
            Descargá el afiche listo para imprimir o compartir en tus redes y estados de WhatsApp.
          </p>
        </div>

        {/* Vista previa del Afiche QR */}
        <div className="bg-white rounded-2xl p-3 flex items-center justify-center border border-slate-200 shadow-inner">
          {posterDataUrl ? (
            <img
              src={posterDataUrl}
              alt={`Afiche QR imprimible de ${displayName}`}
              className="w-full max-w-[270px] h-auto rounded-xl"
            />
          ) : qrDataUrl ? (
            <img
              src={qrDataUrl}
              alt={`Código QR de ${displayName}`}
              className="w-56 h-56"
            />
          ) : (
            <div className="h-64 flex items-center justify-center text-slate-500 text-xs font-semibold">
              Generando afiche QR...
            </div>
          )}
        </div>

        <div className="space-y-2">
          <button
            type="button"
            onClick={handleDownloadPoster}
            disabled={!posterDataUrl && !qrDataUrl}
            className="w-full py-3 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-slate-950 font-black text-xs sm:text-sm cursor-pointer transition-colors shadow-lg"
          >
            Descargar Afiche QR Imprimible (PNG)
          </button>

          <button
            type="button"
            onClick={handleCopyUrl}
            className="w-full py-2.5 px-4 rounded-xl bg-[#151F32] hover:bg-[#1E293B] border border-[#27354D] text-slate-200 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            {copiedUrl ? (
              <>
                <CheckIcon className="w-4 h-4 text-emerald-400" />
                <span className="text-emerald-300">¡Enlace copiado!</span>
              </>
            ) : (
              <>
                <CopyIcon className="w-4 h-4 text-amber-400" />
                <span>Copiar enlace de la Mini-Web</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
