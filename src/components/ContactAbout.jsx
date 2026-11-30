import React from 'react';
import { WhatsAppIcon, SparklesIcon, ShieldCheckIcon } from './Icons';
import Link from 'next/link';
import ContactForm from './ContactForm';
import { BANK_TRANSFER_DETAILS } from '@/data/businesses';

export default function ContactAbout() {
  return (
    <main className="min-h-screen pt-10 pb-16 px-4 md:px-8 container-clean max-w-4xl mx-auto">
      <nav aria-label="Ruta de navegación" className="mb-6 text-xs text-slate-400">
        <ol className="flex items-center gap-1.5">
          <li>
            <Link href="/" className="text-amber-400 font-bold hover:underline">
              Inicio
            </Link>
          </li>
          <li aria-hidden="true">›</li>
          <li aria-current="page" className="text-slate-300">
            Quiénes Somos y Contacto
          </li>
        </ol>
      </nav>

      <div className="glass-panel p-6 sm:p-8 md:p-12 rounded-3xl space-y-8 bg-[#0B1120] border border-[#27354D]">
        <div className="flex items-center gap-3 border-b border-[#27354D] pb-6">
          <SparklesIcon className="w-9 h-9 text-emerald-400 shrink-0" />
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-white">
            Quiénes Somos y Contacto en Paraguay
          </h1>
        </div>

        <div className="space-y-6 text-sm md:text-base text-slate-300 leading-relaxed">
          <h2 className="text-xl font-bold text-white">Nuestra misión en DirectorioPY</h2>
          <p>
            Somos un proyecto paraguayo enfocado en la digitalización práctica de comercios, profesionales independientes y pymes locales. Nuestra misión es conectar a quienes buscan un servicio confiable en su ciudad con comercios reales mediante fichas rápidas, mapa GPS y contacto directo por WhatsApp sin intermediarios ni comisiones.
          </p>
          <p>
            Cubrimos rubros clave como{' '}
            <Link href="/rubro/oficios" className="text-blue-400 hover:underline font-semibold">
              Oficios y Servicios
            </Link>
            ,{' '}
            <Link href="/rubro/salud" className="text-blue-400 hover:underline font-semibold">
              Salud Privada
            </Link>
            ,{' '}
            <Link href="/rubro/gastronomia" className="text-blue-400 hover:underline font-semibold">
              Gastronomía y Eventos
            </Link>{' '}
            y{' '}
            <Link href="/rubro/agro" className="text-blue-400 hover:underline font-semibold">
              Agro e Insumos
            </Link>{' '}
            en Asunción, Gran Asunción, Ciudad del Este, Encarnación y otras ciudades de Paraguay.
          </p>

          <h2 className="text-xl font-bold text-white pt-2 flex items-center gap-2">
            <ShieldCheckIcon className="w-5 h-5 text-emerald-400" />
            <span>Cómo verificamos y actualizamos las fichas</span>
          </h2>
          <ul className="list-disc pl-6 space-y-2">
            <li>
              <strong>Verificación humana de identidad:</strong> La insignia de Comercio Verificado se otorga únicamente cuando nuestro equipo confirma la titularidad del negocio, su número activo de WhatsApp y su ubicación en Paraguay.
            </li>
            <li>
              <strong>Derecho de rectificación o baja:</strong> Si sos titular de un comercio listado y querés actualizar horarios, fotos o solicitar la eliminación de tu ficha, podés escribirnos directamente desde esta página.
            </li>
            <li>
              <strong>Mini-Web para comercios:</strong> Ofrecemos un Plan Gratuito permanente y planes opcionales con pago local en Guaraníes vía SIPAP. Conocé todos los detalles en{' '}
              <Link href="/publicar-comercio" className="text-amber-400 hover:underline font-semibold">
                Publicá tu Comercio y Mini-Web
              </Link>
              .
            </li>
          </ul>

          <div className="mt-6 p-5 sm:p-6 rounded-2xl bg-[#151F32] border border-[#27354D] space-y-5">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-white mb-2">
                ¿Necesitás ayuda o querés registrar tu negocio?
              </h2>
              <p className="text-slate-300 text-sm">
                Completá este formulario para enviarnos tu consulta ordenada directo por WhatsApp, o escribinos directamente a nuestros canales de soporte en Paraguay.
              </p>
            </div>

            <ContactForm />

            <div className="pt-4 border-t border-[#27354D] space-y-4">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Canales directos de Soporte — Paraguay
                </p>
                <div className="flex flex-wrap gap-3">
                  <a
                    href="https://wa.me/595984043197?text=Hola%20equipo%20de%20DirectorioPY.%20Necesito%20ayuda%20con%20la%20plataforma."
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm transition-colors"
                  >
                    <WhatsAppIcon className="w-4 h-4" />
                    <span>WhatsApp Soporte (+595 984 043 197)</span>
                  </a>
                  <a
                    href="https://wa.me/595981747679?text=Hola%20equipo%20de%20soporte%20t%C3%A9cnico%20de%20DirectorioPY.%20Necesito%20ayuda%20con%20la%20plataforma."
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 border border-[#27354D] font-bold text-xs sm:text-sm transition-colors"
                  >
                    <WhatsAppIcon className="w-4 h-4 text-emerald-400" />
                    <span>WhatsApp Alternativo (+595 981 747 679)</span>
                  </a>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-xs text-slate-300">
                <div>
                  <p className="font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Horario de atención
                  </p>
                  <p className="text-slate-200 font-medium">
                    Lunes a sábados: 08:00 hs – 18:00 hs (Hora de Paraguay)
                  </p>
                </div>
                <div>
                  <p className="font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Responsable operativo y jurisdicción
                  </p>
                  <p className="text-slate-200 font-medium">
                    DirectorioPY — Titular: {BANK_TRANSFER_DETAILS.accountHolder} (RUC {BANK_TRANSFER_DETAILS.ruc}) · República del Paraguay.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
