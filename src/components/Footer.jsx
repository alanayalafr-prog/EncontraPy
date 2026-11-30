import React from 'react';
import Link from 'next/link';
import { WhatsAppIcon, MapPinIcon, TractorIcon, ShieldCheckIcon, ParaguayFlagIcon } from './Icons';

export default function Footer() {
  return (
    <footer className="border-t border-[#27354D] bg-[#0F172A] pt-12 pb-10" style={{ marginTop: '24px' }}>
      <div className="container-clean space-y-10">
        {/* Main Columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">
          {/* Column 1: Brand */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2.5 font-bold text-2xl tracking-tight text-white">
              <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center font-black text-white text-lg shadow-md">
                D<span className="text-amber-400">PY</span>
              </div>
              <span>
                Directorio<span className="text-amber-400 font-extrabold">PY</span>
              </span>
              <ParaguayFlagIcon className="w-5 h-3.5 rounded-[2px] shadow-sm shrink-0" />
            </Link>
            <p className="text-xs text-slate-300 leading-relaxed">
              Directorio web de comercios, empresas, oficios y servicios de Paraguay con Mini-Webs móviles y contacto directo por WhatsApp sin comisiones.
            </p>
            <div className="flex flex-col gap-1.5">
              <Link
                href="/publicar-comercio"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-400 hover:text-amber-300 hover:underline"
              >
                <span>Publicá tu comercio y creá tu Mini-Web →</span>
              </Link>
              <Link
                href="/guias"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-amber-400 hover:underline"
              >
                <span>📘 Guías para Negocios en Paraguay →</span>
              </Link>
            </div>
          </div>

          {/* Column 2: Key Niches (enlaces HTML reales) */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <TractorIcon className="w-4 h-4 text-blue-400 shrink-0" />
              <p className="text-xs font-bold text-white uppercase tracking-wider">Rubros en Paraguay</p>
            </div>
            <ul className="space-y-2.5 text-xs text-slate-300">
              <li>
                <Link href="/rubro/oficios" className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <span>🛠️ Oficios y Servicios del Hogar</span>
                </Link>
              </li>
              <li>
                <Link href="/rubro/salud" className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <span>⚕️ Salud Privada y Clínicas</span>
                </Link>
              </li>
              <li>
                <Link href="/rubro/gastronomia" className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <span>🍽️ Gastronomía y Eventos</span>
                </Link>
              </li>
              <li>
                <Link href="/rubro/agro" className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <span>🌾 Agro e Insumos Ganaderos</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Main Cities (enlaces HTML reales individuales) */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <MapPinIcon className="w-4 h-4 text-amber-400 shrink-0" />
              <p className="text-xs font-bold text-white uppercase tracking-wider">Ciudades Activas</p>
            </div>
            <ul className="grid grid-cols-2 gap-x-3 gap-y-2 text-xs text-slate-300">
              <li>
                <Link href="/ciudad/asuncion" className="hover:text-amber-400 transition-colors">
                  📍 Asunción
                </Link>
              </li>
              <li>
                <Link href="/ciudad/fernando-de-la-mora" className="hover:text-amber-400 transition-colors">
                  📍 Fernando de la Mora
                </Link>
              </li>
              <li>
                <Link href="/ciudad/ciudad-del-este" className="hover:text-amber-400 transition-colors">
                  📍 Ciudad del Este
                </Link>
              </li>
              <li>
                <Link href="/ciudad/encarnacion" className="hover:text-amber-400 transition-colors">
                  📍 Encarnación
                </Link>
              </li>
              <li>
                <Link href="/ciudad/luque" className="hover:text-amber-400 transition-colors">
                  📍 Luque
                </Link>
              </li>
              <li>
                <Link href="/ciudad/san-lorenzo" className="hover:text-amber-400 transition-colors">
                  📍 San Lorenzo
                </Link>
              </li>
              <li>
                <Link href="/ciudad/lambare" className="hover:text-amber-400 transition-colors">
                  📍 Lambaré
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Support */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <ShieldCheckIcon className="w-4 h-4 text-emerald-400 shrink-0" />
              <p className="text-xs font-bold text-white uppercase tracking-wider">Soporte y Registro</p>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed mb-3">
              ¿Querés publicar tu negocio o activar tu Mini-Web por transferencia SIPAP? Escribinos directo:
            </p>
            <div className="space-y-2 mt-2">
              <a
                href="https://wa.me/595984043197?text=Hola%20DirectorioPY,%20quisiera%20consultar%20sobre%20el%20directorio."
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp-official w-full py-3 text-xs rounded-xl flex items-center justify-center gap-2 font-bold shadow-md hover:scale-[1.01] transition-transform"
              >
                <WhatsAppIcon className="w-4 h-4 shrink-0" />
                <span>Soporte Técnico (0984 043 197)</span>
              </a>
              <a
                href="https://wa.me/595981747679?text=Hola%20soporte%20t%C3%A9cnico%20de%20DirectorioPY,%20necesito%20ayuda."
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-3 text-xs rounded-xl bg-[#151F32] hover:bg-[#1C2942] text-slate-200 hover:text-white border border-[#27354D] flex items-center justify-center gap-2 font-semibold transition-colors"
              >
                <WhatsAppIcon className="w-4 h-4 shrink-0 text-emerald-400" />
                <span>Soporte Técnico (0981 747 679)</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-[#27354D]/70 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4 mt-8">
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-center sm:text-left">
            <p>© 2026 DirectorioPY — Directorio Web de Paraguay 🇵🇾.</p>
            <div className="flex flex-wrap items-center justify-center gap-3 font-medium text-slate-400">
              <Link href="/publicar-comercio" className="hover:text-amber-400 transition-colors">
                Publicar Comercio
              </Link>
              <span>|</span>
              <Link href="/privacidad" className="hover:text-amber-400 transition-colors">
                Privacidad
              </Link>
              <span>|</span>
              <Link href="/terminos" className="hover:text-amber-400 transition-colors">
                Términos
              </Link>
              <span>|</span>
              <Link href="/contacto" className="hover:text-amber-400 transition-colors">
                Contacto
              </Link>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-sm"></span>
            <span className="text-emerald-400 font-semibold text-xs">Servicio Activo en Paraguay</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
