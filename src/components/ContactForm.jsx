'use client';

import React, { useState } from 'react';
import { WhatsAppIcon } from './Icons';

export default function ContactForm() {
  const [name, setName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [reason, setReason] = useState('Publicar o activar mi Mini-Web');
  const [message, setMessage] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const lines = [
      'Hola equipo de DirectorioPY, les escribo desde el formulario de Contacto:',
      `• Nombre: ${name.trim()}`,
      businessName.trim() ? `• Comercio: ${businessName.trim()}` : '',
      `• Motivo: ${reason}`,
      `• Consulta: ${message.trim()}`,
    ].filter(Boolean);

    const url = `https://wa.me/595984043197?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 pt-2">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1">
          <label htmlFor="contact-name" className="text-xs font-semibold text-slate-300">
            Tu nombre *
          </label>
          <input
            id="contact-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ej: María González"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1120] border border-[#27354D] text-xs sm:text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
          />
        </div>
        <div className="space-y-1">
          <label htmlFor="contact-business" className="text-xs font-semibold text-slate-300">
            Nombre de tu comercio (opcional)
          </label>
          <input
            id="contact-business"
            type="text"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            placeholder="Ej: ServiClima Luque"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1120] border border-[#27354D] text-xs sm:text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="space-y-1">
        <label htmlFor="contact-reason" className="text-xs font-semibold text-slate-300">
          Motivo de contacto
        </label>
        <select
          id="contact-reason"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1120] border border-[#27354D] text-xs sm:text-sm text-white focus:border-blue-500 focus:outline-none"
        >
          <option value="Publicar o activar mi Mini-Web">Publicar o activar mi Mini-Web</option>
          <option value="Verificar mi comercio o reclamar ficha">Verificar mi comercio o reclamar ficha</option>
          <option value="Actualizar datos, fotos u horarios">Actualizar datos, fotos u horarios</option>
          <option value="Reportar un error o solicitar baja de datos">Reportar un error o solicitar baja de datos</option>
          <option value="Otra consulta">Otra consulta</option>
        </select>
      </div>

      <div className="space-y-1">
        <label htmlFor="contact-message" className="text-xs font-semibold text-slate-300">
          Contanos en qué te podemos ayudar *
        </label>
        <textarea
          id="contact-message"
          rows={3}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Escribí los detalles de tu consulta..."
          className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1120] border border-[#27354D] text-xs sm:text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
        />
      </div>

      <button
        type="submit"
        className="btn-whatsapp-official w-full sm:w-auto px-6 py-3 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2"
      >
        <WhatsAppIcon className="w-5 h-5" />
        <span>Enviar consulta por WhatsApp</span>
      </button>
    </form>
  );
}
