import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useOnboardingStore } from '../../store/onboardingStore';
import { pasoAnterior, siguientePendiente, PASOS } from '../../lib/recorrido';
import { portalPath } from '../../lib/location';
import { IconArrowLeft, IconArrowRight, IconCheck } from '../ui/icons';
import type { StepKey } from '../../types/onboarding';

/** Barra fija inferior: volver, avance y continuar al siguiente paso pendiente. */
export function NavegacionGuiada({ actual, loc }: { actual: StepKey; loc: string }) {
  const navigate = useNavigate();
  const steps = useOnboardingStore((s) => s.steps);
  const hecho = steps[actual] === true;
  const anterior = pasoAnterior(actual);
  const siguiente = siguientePendiente(steps, actual);
  const i = PASOS.findIndex((p) => p.key === actual);

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-navy-950/85 backdrop-blur-xl">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 h-[72px] flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate(anterior ? portalPath(loc, anterior.route) : portalPath(loc))}
          className="inline-flex items-center gap-2 h-11 px-3 rounded-xl text-sm text-paper-300 hover:text-paper-50 hover:bg-white/5 transition-colors"
        >
          <IconArrowLeft size={16} />
          <span className="hidden sm:inline">{anterior ? 'Anterior' : 'Inicio'}</span>
        </button>

        <div className="flex-1 min-w-0 hidden md:flex items-center gap-3">
          <div className="flex gap-1">
            {PASOS.map((p, k) => (
              <span key={p.key} className={`h-1.5 rounded-full transition-all duration-500 ${k === i ? 'w-6 bg-gold-300' : steps[p.key] === true ? 'w-3 bg-[#6FD6A8]' : 'w-3 bg-white/15'}`} />
            ))}
          </div>
          <span className="text-xs text-paper-300/90 truncate">
            {hecho ? <span className="inline-flex items-center gap-1 text-[#8BE3BC]"><IconCheck size={12} stroke={3} /> Paso listo</span> : 'Completa este paso o déjalo para después'}
          </span>
        </div>

        <div className="ml-auto flex items-center gap-2">
          {siguiente ? (
            hecho ? (
              <button type="button" onClick={() => navigate(portalPath(loc, siguiente.route))}
                className="brillo inline-flex items-center gap-2 h-11 px-5 rounded-xl bg-gradient-to-r from-gold-400 to-gold-300 text-navy-900 font-semibold text-sm shadow-[0_10px_30px_-10px_rgba(227,192,106,0.7)] hover:scale-[1.02] transition-transform">
                <span className="truncate max-w-[52vw] sm:max-w-none">Siguiente: {siguiente.title.replace(/^Conectar /, '')}</span>
                <IconArrowRight size={16} />
              </button>
            ) : (
              <button type="button" onClick={() => navigate(portalPath(loc, siguiente.route))}
                className="inline-flex items-center gap-2 h-11 px-4 rounded-xl border border-white/15 text-sm text-paper-50 hover:border-gold-300/60 hover:bg-white/5 transition-colors">
                Saltar por ahora <IconArrowRight size={15} />
              </button>
            )
          ) : (
            <button type="button" onClick={() => navigate(portalPath(loc))}
              className="brillo inline-flex items-center gap-2 h-11 px-5 rounded-xl bg-gradient-to-r from-gold-400 to-gold-300 text-navy-900 font-semibold text-sm">
              {hecho ? 'Ver mi resumen' : 'Volver al inicio'} <IconArrowRight size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default NavegacionGuiada;
