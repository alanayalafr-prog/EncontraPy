import React from 'react';
import { ShieldCheckIcon } from './Icons';
import Link from 'next/link';
import { BANK_TRANSFER_DETAILS } from '@/data/businesses';

export default function PrivacyPolicy() {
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
            Política de Privacidad
          </li>
        </ol>
      </nav>

      <div className="glass-panel p-6 sm:p-8 md:p-12 rounded-3xl space-y-8 bg-[#0B1120] border border-[#27354D]">
        <div className="flex items-center gap-3 border-b border-[#27354D] pb-6">
          <ShieldCheckIcon className="w-9 h-9 text-blue-400 shrink-0" />
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-white">
            Política de Privacidad
          </h1>
        </div>

        <div className="space-y-6 text-sm md:text-base text-slate-300 leading-relaxed">
          <p>
            En <strong>DirectorioPY</strong> (operado en la República del Paraguay bajo la titularidad de {BANK_TRANSFER_DETAILS.accountHolder}, RUC {BANK_TRANSFER_DETAILS.ruc}), respetamos tu privacidad y protegemos la información que compartís al utilizar nuestra plataforma. Esta Política de Privacidad explica qué datos recopilamos, cómo los usamos y cómo podés actualizarlos o eliminarlos.
          </p>

          <h2 className="text-xl font-bold text-white pt-4">1. Información que recopilamos</h2>
          <p>
            Al registrar o reclamar un comercio en nuestro directorio, recopilamos los datos comerciales proporcionados voluntariamente: nombre del comercio, categoría, ciudad, dirección o zona, horarios, teléfono/WhatsApp, fotografías y enlaces a redes sociales o sitio web. Esta información comercial se publica con el objetivo explícito de que clientes potenciales puedan contactarte directamente.
          </p>
          <p>
            Para los visitantes generales, recopilamos métricas agregadas de navegación y rendimiento (por ejemplo, páginas visitadas o clics en enlaces de contacto) mediante analítica técnica, sin vender datos personales a terceros.
          </p>

          <h2 className="text-xl font-bold text-white pt-4">2. Cookies y analítica</h2>
          <p>
            Utilizamos cookies y almacenamiento local del navegador para recordar preferencias de interfaz (como la aceptación del aviso de cookies) y medir el rendimiento técnico del sitio. En caso de habilitar redes publicitarias de terceros en el futuro, esta política será actualizada con los enlaces correspondientes de gestión de preferencias.
          </p>

          <h2 className="text-xl font-bold text-white pt-4">3. Cómo utilizamos tu información</h2>
          <ul className="list-disc pl-6 space-y-2">
            <li>Publicar y mantener visible la ficha o Mini-Web de tu comercio en DirectorioPY.</li>
            <li>Verificar la autenticidad del comercio cuando solicitás la insignia de Comercio Verificado o la activación de un plan SIPAP.</li>
            <li>Mejorar la velocidad, seguridad y precisión de las búsquedas locales en Paraguay.</li>
          </ul>

          <h2 className="text-xl font-bold text-white pt-4">4. Rectificación, actualización y eliminación de datos</h2>
          <p>
            Cualquier titular de un comercio o usuario puede solicitar en todo momento la modificación, actualización o eliminación definitiva de su ficha o información de contacto escribiéndonos a través de nuestra página de{' '}
            <Link href="/contacto" className="text-blue-400 hover:underline font-semibold">
              Contacto y Soporte
            </Link>
            .
          </p>

          <h2 className="text-xl font-bold text-white pt-4">5. Enlaces a sitios de terceros</h2>
          <p>
            Nuestro directorio incluye enlaces hacia WhatsApp, Google Maps, Instagram, Facebook y sitios web oficiales de cada comercio. DirectorioPY no controla las políticas de privacidad de esos servicios externos.
          </p>

          <h2 className="text-xl font-bold text-white pt-4">6. Legislación aplicable y contacto</h2>
          <p>
            Esta política se rige por las leyes vigentes de la República del Paraguay. Si tenés consultas sobre privacidad o protección de datos, escribinos mediante nuestro{' '}
            <Link href="/contacto" className="text-blue-400 hover:underline font-semibold">
              formulario de contacto o WhatsApp oficial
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
