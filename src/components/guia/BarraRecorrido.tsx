import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useOnboardingStore } from '../../store/onboardingStore';
import { PASOS } from '../../lib/recorrido';
import { portalPath } from '../../lib/location';
import { IconCheck } from '../ui/icons';
import type { StepKey } from '../../types/onboarding';

/** Línea de los 5 pasos: hechos en dorado, el actual destacado y los demás clicables. */
export function BarraRecorrido({ actual, loc }: { actual: StepKey; loc: string }) {
  const navigate = useNavigate();
  const steps = useOnboardingStore((s) => s.steps);
  const iActual = PASOS.findIndex((p) => p.key === actual);
  const hechos = PASOS.filter((p) => steps[p.key] === true).length;
  const avance = (hechos / PASOS.length) * 100;

  return (
    <nav aria-label="Recorrido del onboarding" className="mb-8">
      <div className="flex items-center justify-between mb-4 text-[11px] uppercase tracking-[0.16em]">
        <span className="text-gold-300">Paso {iActual + 1} de {PASOS.length}</span>
        <span className="text-paper-300/80">{hechos} completados</span>
      </div>
      <ol className="relative grid grid-cols-5">
        {/* riel */}
        <span aria-hidden className="absolute left-[10%] right-[10%] top-[19px] h-[2px] rounded-full bg-white/10" />
        <span aria-hidden className="absolute left-[10%] top-[19px] h-[2px] rounded-full bg-gradient-to-r from-gold-400 to-gold-200 shadow-[0_0_12px_rgba(227,192,106,0.6)] transition-[width] duration-700"
          style={{ width: `${avance * 0.8}%` }} />
        {PASOS.map((p, i) => {
          const hecho = steps[p.key] === true;
          const esActual = p.key === actual;
          const Icon = p.icon;
          return (
            <li key={p.key} className="relative flex flex-col items-center">
              <button
                type="button"
                onClick={() => navigate(portalPath(loc, p.route))}
                aria-current={esActual ? 'step' : undefined}
                aria-label={`Paso ${i + 1}: ${p.title}${hecho ? ' (completado)' : ''}`}
                className={`relative z-10 grid place-items-center w-10 h-10 rounded-full border-2 transition-all duration-300 ${
                  esActual
                    ? 'bg-gold-300 border-gold-200 text-navy-900 scale-110 shadow-[0_0_0_6px_rgba(227,192,106,0.18),0_0_30px_rgba(227,192,106,0.5)]'
                    : hecho
                      ? 'bg-[#1d3a2f] border-[#6FD6A8]/60 text-[#8BE3BC] hover:scale-105'
                      : 'bg-[#101c33] border-white/20 text-paper-300 hover:border-gold-300/70 hover:text-gold-200'
                }`}
              >
                {hecho && !esActual ? <IconCheck size={16} stroke={2.6} /> : <Icon size={16} />}
                {esActual && <span aria-hidden className="absolute inset-0 rounded-full border-2 border-gold-300 animate-ping opacity-40" />}
              </button>
              <span className={`mt-2.5 text-center text-[11px] leading-tight px-1 ${esActual ? 'text-paper-50 font-medium' : 'text-paper-300/80 hidden sm:block'}`}>
                {p.title.replace(/^Conectar /, '').replace(/^Configurar /, '')}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export default BarraRecorrido;
