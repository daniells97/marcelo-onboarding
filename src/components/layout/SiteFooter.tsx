import React from 'react';
import { SUPPORT_WHATSAPP, supportUrl } from '../../lib/location';

// Antes: enlaces "#" vacíos y un WhatsApp de demo. Ahora solo se muestra soporte si está configurado.
export function SiteFooter() {
  return (
    <footer className="border-t hairline mt-16 py-8">
      <div className="max-w-6xl mx-auto px-6 lg:px-10 flex flex-col md:flex-row gap-3 md:items-center md:justify-between text-xs text-ink-500">
        <div className="flex items-center gap-3">
          <span className="font-serif text-sm text-navy-900">Marcelo <span className="italic text-gold-500">CRM</span></span>
          <span>· Portal privado · No comparta su enlace</span>
        </div>
        {supportUrl && (
          <div className="flex gap-5">
            <a href={supportUrl} target="_blank" rel="noopener noreferrer" className="hover:text-navy-900">
              Soporte por WhatsApp: {SUPPORT_WHATSAPP}
            </a>
          </div>
        )}
      </div>
    </footer>
  );
}

export default SiteFooter;
