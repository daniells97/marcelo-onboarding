import React, { useEffect, useState } from 'react';
import { getLocationId } from '../../lib/location';
import { useOnboardingStore } from '../../store/onboardingStore';
import type { StepKey } from '../../types/onboarding';
import { IconCheck, IconArrowRight } from '../ui/icons';

interface InstructionsItem {
  title: string;
  sub?: string;
  code?: string;
  extra?: React.ReactNode;
}

interface Props {
  items: InstructionsItem[];
  /** Si se indica, la lista es guiada: cada acción se marca como hecha y se recuerda en el navegador. */
  guia?: string;
}

const clave = (guia: string) => `onboarding:guia:${getLocationId() ?? ''}:${guia}`;

/** Lleva al botón de verificar/completar del paso. */
export const irAAcciones = () => document.getElementById('acciones-paso')?.scrollIntoView({ behavior: 'smooth', block: 'center' });

export function InstructionsList({ items, guia }: Props) {
  const [hechos, setHechos] = useState<number[]>(() => {
    if (!guia) return [];
    try { return JSON.parse(localStorage.getItem(clave(guia)) ?? '[]'); } catch { return []; }
  });
  useEffect(() => { if (guia) localStorage.setItem(clave(guia), JSON.stringify(hechos)); }, [guia, hechos]);

  const pasoHecho = useOnboardingStore((s) => (guia ? s.steps[guia.split('-')[0] as StepKey] === true : false));
  const actual = guia ? items.findIndex((_, i) => !hechos.includes(i)) : -1;
  const todo = guia && actual === -1;
  const alternar = (i: number) => setHechos((h) => {
    const nuevo = h.includes(i) ? h.filter((x) => x !== i) : [...h, i];
    if (!h.includes(i) && nuevo.length === items.length) setTimeout(irAAcciones, 450);
    return nuevo;
  });

  return (
    <div>
      {guia && (
        <div className="mb-2 flex items-center gap-3">
          <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
            <div className="h-full rounded-full bg-gradient-to-r from-gold-400 to-gold-200 transition-[width] duration-500" style={{ width: `${(hechos.length / items.length) * 100}%` }} />
          </div>
          <span className="text-xs text-ink-500 num-pill whitespace-nowrap">{hechos.length} de {items.length} listas</span>
        </div>
      )}
      <ol className="space-y-0">
        {items.map((it, i) => {
          const hecho = hechos.includes(i);
          const esActual = i === actual;
          return (
            <li key={i} className={`grid grid-cols-[auto,1fr] gap-x-5 gap-y-1 py-5 border-b hairline last:border-b-0 transition-opacity duration-300 ${guia && !esActual && !hecho ? 'opacity-80' : ''}`}>
              <div className="flex flex-col items-center">
                {guia ? (
                  <button
                    type="button"
                    onClick={() => alternar(i)}
                    aria-pressed={hecho}
                    aria-label={hecho ? `Desmarcar acción ${i + 1}` : `Marcar acción ${i + 1} como hecha`}
                    className={`relative w-9 h-9 rounded-full grid place-items-center font-serif text-[15px] num-pill border-2 transition-all duration-300 ${
                      hecho
                        ? 'bg-[#1f7a5a] border-[#6FD6A8] text-white'
                        : esActual
                          ? 'bg-gold-300 border-gold-200 text-navy-900 shadow-[0_0_0_5px_rgba(227,192,106,0.15)]'
                          : 'bg-transparent border-white/25 text-paper-300 hover:border-gold-300/70'
                    }`}
                  >
                    {hecho ? <IconCheck size={16} stroke={3} /> : i + 1}
                  </button>
                ) : (
                  <span className="w-8 h-8 rounded-full bg-navy-900 text-paper-50 grid place-items-center font-serif text-[15px] num-pill">{i + 1}</span>
                )}
                {i < items.length - 1 && <span className={`w-px flex-1 mt-1 ${hecho ? 'bg-[#6FD6A8]/50' : 'vert-dash'}`} />}
              </div>
              <div className="pb-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`font-medium text-[15px] ${hecho ? 'text-ink-500 line-through decoration-white/30' : 'text-navy-900'}`}>{it.title}</span>
                  {esActual && <span className="rounded-full bg-gold-300/15 border border-gold-300/40 text-gold-200 text-[10px] uppercase tracking-[0.14em] px-2 py-0.5">Ahora</span>}
                </div>
                {it.sub && (!guia || !hecho) && <div className="text-sm text-ink-500 mt-1 leading-relaxed">{it.sub}</div>}
                {it.code && (
                  <div className="mt-2 inline-flex items-center gap-2 bg-paper-100 border hairline rounded-md px-2.5 py-1.5 text-xs font-mono text-navy-900">
                    {it.code}
                  </div>
                )}
                {(!guia || !hecho) && it.extra}
                {esActual && (
                  <button type="button" onClick={() => alternar(i)}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 h-9 text-xs font-medium text-paper-50 hover:border-[#6FD6A8]/70 hover:bg-[#1f7a5a]/20 transition-colors">
                    <IconCheck size={13} stroke={3} /> Ya lo hice
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      {todo && (
        <button type="button" onClick={irAAcciones}
          className="subir mt-4 w-full flex items-center gap-3 rounded-2xl border border-[#6FD6A8]/40 bg-[#0d2e28]/85 px-5 py-4 text-left">
          <span className="grid place-items-center w-9 h-9 rounded-full bg-[#1f7a5a] text-white"><IconCheck size={16} stroke={3} /></span>
          <span className="flex-1">
            <span className="block text-sm font-medium text-paper-50">¡Hiciste todas las acciones!</span>
            <span className="block text-xs text-[#B9EBD3]">{pasoHecho ? 'Este paso ya está completado. Puedes seguir con el siguiente.' : 'Último paso: confirma abajo para completar este paso.'}</span>
          </span>
          <IconArrowRight size={16} className="text-[#8BE3BC]" />
        </button>
      )}
    </div>
  );
}

export default InstructionsList;
