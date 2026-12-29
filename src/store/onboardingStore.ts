import { create } from 'zustand';
import type { OnboardingState, StepKey, FormData } from '../types/onboarding';

// Antes venía precargado con datos de demo ("Inmobiliaria Horizonte"), el
// formulario marcado como completo y una "última revisión" inventada.
export const EMPTY_FORM: FormData = {
  empresa: '', rubro: '', producto: '', publico: '', tono: '',
  primary: '#0F1A2E', secondary: '#D4A14A', logoName: '',
  telefono: '', email: '', web: '', instagram: '', facebook: '', whats: '', meet: '',
  problema: '', resultado: '', diferenciador: '', objecion: '', cta: '',
  cal_nombre: '', cal_duracion: '30', cal_reunion: 'googlemeet', cal_max_dia: '0', cal_gestion: 'si', cal_omitir: false,
};

// Sin persistencia en localStorage: la fuente de verdad es el servidor
// (antes el checklist podía quedar desfasado entre dispositivos).
export const useOnboardingStore = create<OnboardingState>()((set) => ({
  locationId: '',
  businessName: '',
  contactName: '',
  loadedAt: null,
  steps: { form: false, gmail: false, whatsapp: false, redes: false, dominio: null },
  form: EMPTY_FORM,
  setStep: (key: StepKey, value: boolean) => set((s) => ({ steps: { ...s.steps, [key]: value } })),
  setForm: (data: Partial<FormData>) => set((s) => ({ form: { ...s.form, ...data } })),
  patch: (data) => set((s) => ({ ...s, ...data })),
}));
