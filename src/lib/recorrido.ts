import { STEPS_META } from '../constants/steps';
import type { StepKey, StepMeta } from '../types/onboarding';

/** Orden del recorrido guiado. */
export const ORDEN: StepKey[] = ['form', 'gmail', 'redes', 'whatsapp', 'dominio'];
export const PASOS: StepMeta[] = ORDEN.map((k) => STEPS_META[k]);

type Steps = Partial<Record<StepKey, unknown>>;
const hecho = (steps: Steps, k: StepKey) => steps[k] === true;

/** Siguiente paso sin completar después de `actual` (da la vuelta al inicio). null si no queda ninguno. */
export function siguientePendiente(steps: Steps, actual?: StepKey): StepMeta | null {
  const i = actual ? ORDEN.indexOf(actual) : -1;
  const orden = [...ORDEN.slice(i + 1), ...ORDEN.slice(0, Math.max(i, 0))];
  const k = orden.find((x) => x !== actual && !hecho(steps, x));
  return k ? STEPS_META[k] : null;
}

/** Paso inmediatamente anterior / posterior en el orden (sin mirar estado). */
export const pasoAnterior = (actual: StepKey): StepMeta | null => {
  const i = ORDEN.indexOf(actual);
  return i > 0 ? STEPS_META[ORDEN[i - 1]] : null;
};
export const pasoSiguiente = (actual: StepKey): StepMeta | null => {
  const i = ORDEN.indexOf(actual);
  return i < ORDEN.length - 1 ? STEPS_META[ORDEN[i + 1]] : null;
};
