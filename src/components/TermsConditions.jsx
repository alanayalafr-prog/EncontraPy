import React from 'react';
import { ShieldCheckIcon } from './Icons';
import Link from 'next/link';
import { BANK_TRANSFER_DETAILS } from '@/data/businesses';

export default function TermsConditions() {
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
            Términos y Condiciones
          </li>
        </ol>
      </nav>

      <div className="glass-panel p-6 sm:p-8 md:p-12 rounded-3xl space-y-8 bg-[#0B1120] border border-[#27354D]">
        <div className="flex items-center gap-3 border-b border-[#27354D] pb-6">
          <ShieldCheckIcon className="w-9 h-9 text-amber-400 shrink-0" />
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-white">
            Términos y Condiciones de Uso
          </h1>
        </div>

        <div className="space-y-6 text-sm md:text-base text-slate-300 leading-relaxed">
          <p>
            Bienvenido a <strong>DirectorioPY</strong> (operado en la República del Paraguay bajo la titularidad de {BANK_TRANSFER_DETAILS.accountHolder}, RUC {BANK_TRANSFER_DETAILS.ruc}). Al acceder o utilizar este sitio web, aceptás los presentes Términos y Condiciones.
          </p>

          <h2 className="text-xl font-bold text-white pt-4">1. Descripción del servicio</h2>
          <p>
            DirectorioPY es un directorio comercial y plataforma de Mini-Webs que facilita que usuarios en Paraguay encuentren comercios, empresas y profesionales locales y los contacten directamente por WhatsApp o teléfono sin intermediación ni comisiones por venta.
          </p>

          <h2 className="text-xl font-bold text-white pt-4">2. Responsabilidad sobre la información</h2>
          <p>
            Los horarios, precios, fotografías, enlaces y servicios publicados corresponden a cada comercio listado. <strong>DirectorioPY no interviene en contrataciones ni transacciones</strong> entre clientes y comercios y no asume responsabilidad por la calidad, disponibilidad o cumplimiento de los servicios prestados por terceros.
          </p>
          <p>
            En el rubro de Salud Privada, la información publicada tiene carácter exclusivamente informativo de contacto y no constituye recomendación ni diagnóstico médico.
          </p>

          <h2 className="text-xl font-bold text-white pt-4">3. Registro de comercios, verificación y planes SIPAP</h2>
          <ul className="list-disc pl-6 space-y-2">
            <li>Al publicar o reclamar una ficha, declarás ser titular legítimo o representante autorizado del comercio.</li>
            <li>
              <strong>Plan Gratuito (Gs. 0):</strong> Permite listar tu comercio y contar con una Mini-Web inicial sin costo.
            </li>
            <li>
              <strong>Planes de pago (Pro Mensual, Pro Trimestral y VIP Anual):</strong> Se abonan en Guaraníes mediante transferencia SIPAP. Los beneficios de visibilidad, galería y soporte se mantienen activos durante el período abonado. Consultá los precios actualizados en{' '}
              <Link href="/publicar-comercio" className="text-amber-400 hover:underline font-semibold">
                Publicar Comercio
              </Link>
              .
            </li>
            <li>
              <strong>Insignia de Comercio Verificado:</strong> Requiere validación real por parte del equipo de DirectorioPY y puede ser revocada si se detectan datos falsos o denuncias fundadas.
            </li>
            <li>Nos reservamos el derecho de editar, suspender o retirar fichas que incluyan información falsa, engañosa o contraria a las leyes de la República del Paraguay.</li>
          </ul>

          <h2 className="text-xl font-bold text-white pt-4">4. Reseñas y contenido de usuarios</h2>
          <p>
            Las opiniones enviadas por visitantes deben reflejar experiencias reales y respetuosas. Nos reservamos el derecho de moderar o eliminar comentarios spam, ofensivos o fraudulentos.
          </p>

          <h2 className="text-xl font-bold text-white pt-4">5. Propiedad intelectual y modificaciones</h2>
          <p>
            El diseño, código fuente y marca de DirectorioPY pertenecen a su titular. Cada comercio conserva los derechos sobre las fotografías y logotipos propios que proporcione para su publicación. Podemos actualizar estos términos cuando resulte necesario.
          </p>

          <h2 className="text-xl font-bold text-white pt-4">6. Jurisdicción y contacto legal</h2>
          <p>
            Estos términos se rigen por las leyes de la República del Paraguay. Para consultas, reclamos o solicitudes de baja, comunicate mediante nuestra sección de{' '}
            <Link href="/contacto" className="text-blue-400 hover:underline font-semibold">
              Contacto
            </Link>
            .
          </p>

          <div className="pt-6 border-t border-[#27354D] text-xs text-slate-500">
            Última actualización: Noviembre 2026 · DirectorioPY (Paraguay).
          </div>
        </div>
      </div>
    </main>
  );
}
