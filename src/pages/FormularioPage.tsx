import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { useOnboardingStore } from '../store/onboardingStore';
import { useToast } from '../components/ui/Toast';
import { STEPS_META } from '../constants/steps';
import { RUBROS, TONOS, WIZARD_STEPS, STEP_FIELDS } from '../constants/rubros';
import { validate, normalizeField } from '../lib/validators';
import { fireConfetti } from '../lib/confetti';
import { api } from '../lib/api';
import { getLocationId, portalPath } from '../lib/location';
import type { OnboardingSaveResponse } from '../types/onboarding';
import { siguientePendiente } from '../lib/recorrido';
import { DetailLayout } from '../components/layout/DetailLayout';
import { WizardProgress } from '../components/wizard/WizardProgress';
import { StepHeader } from '../components/wizard/StepHeader';
import { ReviewScreen } from '../components/wizard/ReviewScreen';
import { SuccessScreen } from '../components/wizard/SuccessScreen';
import { SplashScreen } from '../components/wizard/SplashScreen';
import {
  FloatingInput,
  FloatingTextarea,
  FloatingColor,
  ChipGroup,
  LogoDropWizard,
  FormSkeleton,
} from '../components/wizard/FormFields';
import { Btn } from '../components/ui/Btn';
import { IconArrowLeft, IconArrowRight, IconCheck, IconAlert } from '../components/ui/icons';

interface Draft {
  empresa: string;
  rubro: string;
  producto: string;
  publico: string;
  tono: string;
  primary: string;
  secondary: string;
  logoName: string;
  logoBase64?: string;
  telefono: string;
  email: string;
  web: string;
  instagram: string;
  facebook: string;
  whats: string;
  meet: string;
  problema: string;
  resultado: string;
  diferenciador: string;
  objecion: string;
  cta: string;
  cal_nombre: string;
  cal_duracion: string;
  cal_reunion: string;
  cal_max_dia: string;
  cal_gestion: string;
  cal_omitir: boolean;
  [key: string]: unknown;
}

const EMPTY_DRAFT: Draft = {
  tono: 'cercano', empresa: '', rubro: '', producto: '', publico: '',
  problema: '', resultado: '', diferenciador: '', objecion: '', cta: '',
  primary: '#0F1A2E', secondary: '#D4A14A', logoName: '',
  telefono: '', email: '', web: '', instagram: '', facebook: '', whats: '', meet: '',
  cal_nombre: '', cal_duracion: '30', cal_reunion: 'googlemeet', cal_max_dia: '0', cal_gestion: 'si', cal_omitir: false,
};

function stepIsValid(stepId: string, draft: Draft): boolean {
  return STEP_FIELDS[stepId].every(k => !validate(k, draft[k]));
}

const CAL_PRESETS = ['Consulta gratuita', 'Demo del producto', 'Asesoría inicial', 'Reunión de seguimiento'];
const DIF_PRESETS = ['Experiencia comprobada','Resultados garantizados','Atención personalizada','Precio justo','Metodología propia'];
const OBJ_PRESETS = ['El precio les parece alto','No confían todavía','Ya lo intentaron antes y no funcionó','No tienen tiempo ahora','No ven la urgencia'];

function problemPresets(rubro: string): string[] {
  const r = rubro || '';
  if (r.includes('Consultoría')) return ['No saben cómo escalar su negocio','Pierden tiempo en procesos manuales','No tienen claridad en sus números','Les cuesta conseguir clientes'];
  if (r.includes('Inmobiliaria')) return ['No saben en quién confiar','No encuentran la propiedad ideal','Miedo a tomar una mala decisión','Proceso muy complicado'];
  if (r.includes('Seguros')) return ['No entienden qué póliza necesitan','Miedo a pagar de más','No confían en las aseguradoras','Proceso muy burocrático'];
  if (r.includes('Educación')) return ['No tienen tiempo para estudiar','Cursos que no dan resultados reales','No saben por dónde empezar','Precio muy alto'];
  if (r.includes('Salud')) return ['No encuentran un especialista de confianza','Largas esperas para citas','Tratamientos muy costosos','Miedo al diagnóstico'];
  return ['Les cuesta conseguir clientes','Procesos ineficientes','No tienen tiempo','Falta de confianza en el mercado'];
}

/** Campos del formulario → nombres de la API. Solo los pasos indicados. */
function toPayload(d: Draft, stepIds: string[]): Record<string, unknown> {
  const map: Record<string, [string, unknown]> = {
    empresa: ['nombre_empresa', d.empresa], rubro: ['sector', d.rubro], producto: ['producto', d.producto], publico: ['publico', d.publico],
    problema: ['problema', d.problema], resultado: ['resultado', d.resultado], diferenciador: ['diferenciador', d.diferenciador], objecion: ['objecion', d.objecion], cta: ['cta', d.cta],
    tono: ['tono', d.tono], primary: ['color_primario', d.primary], secondary: ['color_secundario', d.secondary],
    telefono: ['telefono', d.telefono], email: ['email', d.email], web: ['sitio_web', d.web],
    instagram: ['instagram', d.instagram], facebook: ['facebook', d.facebook], whats: ['whatsapp', d.whats], meet: ['meet', d.meet],
    cal_nombre: ['cal_nombre', d.cal_nombre], cal_duracion: ['cal_duracion', d.cal_duracion], cal_reunion: ['cal_reunion', d.cal_reunion],
    cal_max_dia: ['cal_max_dia', d.cal_max_dia], cal_gestion: ['cal_gestion', d.cal_gestion],
  };
  const out: Record<string, unknown> = {};
  for (const id of stepIds) for (const k of STEP_FIELDS[id]) if (map[k]) out[map[k][0]] = map[k][1];
  if (stepIds.includes('voz')) {
    // El logo en base64 se envía una sola vez; luego viaja la URL ya subida (antes se resubía en cada paso).
    out.logo = d.logoBase64 || d.logoName || '';
  }
  if (stepIds.includes('calendario')) out.cal_omitir = d.cal_omitir;
  return out;
}

const draftKey = (loc: string) => `marcelo_onboarding_draft_${loc}`;

export default function FormularioPage() {
  const step = STEPS_META.form;
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { setForm, setStep, form, loadedAt } = useOnboardingStore();
  const toast = useToast();
  const loc = getLocationId() ?? '';

  const [draft, setDraft] = useState<Draft>(() => ({ ...EMPTY_DRAFT }));
  const loading = !loadedAt;
  const [stepIdx, setStepIdx] = useState(0);
  const [dir, setDir] = useState(1);
  const [errors, setErrors] = useState<Record<string, string | null>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [confirmed, setConfirmed] = useState(false);
  const [splashDone, setSplashDone] = useState(() => {
    try { return sessionStorage.getItem('marcelo_splash_done') === '1'; } catch { return false; }
  });
  const [fadingOut, setFadingOut] = useState(false);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(false);
  // "Otro" elegido explícitamente (antes el campo libre aparecía siempre que el valor estuviera vacío).
  const [otro, setOtro] = useState<Record<string, boolean>>({});
  const hydrated = useRef(false);
  const topRef = useRef<HTMLDivElement>(null);

  // Se toma lo que ya cargó el portal (antes se pedía al servidor por segunda vez)
  // y, si hay un borrador local sin enviar, se recupera encima.
  useEffect(() => {
    if (!loadedAt || hydrated.current) return;
    hydrated.current = true;
    let local: Partial<Draft> = {};
    try { local = JSON.parse(localStorage.getItem(draftKey(loc)) || '{}'); } catch { /* sin borrador */ }
    const base: Draft = { ...EMPTY_DRAFT, ...(form as unknown as Draft), tono: form.tono || EMPTY_DRAFT.tono };
    const merged = { ...base, ...local, logoBase64: undefined };
    setDraft(merged);
    setOtro({
      rubro: Boolean(merged.rubro) && !RUBROS.some(r => r.label === merged.rubro),
      problema: Boolean(merged.problema) && !problemPresets(merged.rubro).includes(merged.problema),
      diferenciador: Boolean(merged.diferenciador) && !DIF_PRESETS.includes(merged.diferenciador),
      objecion: Boolean(merged.objecion) && !OBJ_PRESETS.includes(merged.objecion),
      cal_nombre: Boolean(merged.cal_nombre) && !CAL_PRESETS.includes(merged.cal_nombre),
    });
  }, [loadedAt, form, loc]);

  // Borrador local: si se cierra la pestaña a mitad de camino no se pierde nada.
  useEffect(() => {
    if (!hydrated.current || confirmed) return;
    const { logoBase64: _omit, ...rest } = draft;
    try { localStorage.setItem(draftKey(loc), JSON.stringify(rest)); } catch { /* cuota llena */ }
  }, [draft, loc, confirmed]);

  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return; }
    topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [stepIdx]);

  const leaveSplash = () => {
    if (fadingOut) return;
    setFadingOut(true);
    setTimeout(() => {
      try { sessionStorage.setItem('marcelo_splash_done', '1'); } catch { /* modo privado */ }
      setSplashDone(true);
    }, 800);
  };

  const PROB_PRESETS = useMemo(() => problemPresets(draft.rubro), [draft.rubro]);

  if (!splashDone) {
    return <SplashScreen fadingOut={fadingOut} onContinue={leaveSplash} />;
  }

  const inReview = stepIdx === WIZARD_STEPS.length;
  const currentStep = WIZARD_STEPS[stepIdx] || WIZARD_STEPS[WIZARD_STEPS.length - 1];
  const isLast = stepIdx === WIZARD_STEPS.length - 1;
  const busy = loading || saveState === 'saving';

  const update = (k: string, v: unknown) => {
    setDraft(d => ({ ...d, [k]: v }));
    if (touched[k]) setErrors(e => ({ ...e, [k]: validate(k, v) }));
  };

  const blur = (k: string) => {
    const v = normalizeField(k, draft[k]);
    if (v !== draft[k]) setDraft(d => ({ ...d, [k]: v }));
    setTouched(t => ({ ...t, [k]: true }));
    setErrors(e => ({ ...e, [k]: validate(k, v) }));
  };

  /** Guarda en el servidor los pasos hechos hasta ahora. Devuelve false si falló. */
  const persist = async (d: Draft, stepIds: string[], extra: Record<string, unknown> = {}): Promise<boolean> => {
    setSaveState('saving');
    try {
      const res = await api.save<OnboardingSaveResponse>({ locationId: loc, ...toPayload(d, stepIds), ...extra });
      if (res.logoUrl) setDraft(x => ({ ...x, logoName: res.logoUrl!, logoBase64: undefined }));
      setSaveState('saved'); setTimeout(() => setSaveState(st => (st === 'saved' ? 'idle' : st)), 900);
      return true;
    } catch (e) {
      setSaveState('error'); setTimeout(() => setSaveState(st => (st === 'error' ? 'idle' : st)), 2500);
      toast({ kind: 'warn', title: 'No pudimos guardar este paso', desc: (e as Error).message });
      return false;
    }
  };

  const next = async () => {
    if (busy) return;
    const fields = STEP_FIELDS[currentStep.id];
    const normalized = { ...draft };
    fields.forEach(k => { normalized[k] = normalizeField(k, draft[k]); });
    // Al avanzar por el calendario se desactiva "omitir" (antes quedaba omitido para siempre).
    if (currentStep.id === 'calendario') normalized.cal_omitir = false;
    const t = { ...touched }; const e = { ...errors };
    fields.forEach(k => { t[k] = true; e[k] = validate(k, normalized[k]); });
    setDraft(normalized); setTouched(t); setErrors(e);
    const firstBad = fields.find(k => e[k]);
    if (firstBad) {
      // Antes el botón quedaba deshabilitado sin decir qué faltaba.
      toast({ kind: 'warn', title: 'Revisa los campos marcados', desc: e[firstBad] ?? undefined });
      setTimeout(() => {
        const el = document.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid="true"] button');
        el?.focus(); el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 60);
      return;
    }
    const done = WIZARD_STEPS.slice(0, stepIdx + 1).map(s => s.id);
    if (!(await persist(normalized, done))) return;
    setDir(1); setStepIdx(i => i + 1);
  };

  const skipCalendar = async () => {
    if (busy) return;
    const d = { ...draft, cal_omitir: true };
    setDraft(d);
    if (!(await persist(d, WIZARD_STEPS.map(s => s.id)))) return;
    setDir(1); setStepIdx(WIZARD_STEPS.length);
  };

  const back = () => { if (stepIdx === 0 || busy) return; setDir(-1); setStepIdx(i => i - 1); };

  const submit = async () => {
    if (submitting) return;
    // Por si se editó algo desde la revisión: todos los pasos deben ser válidos.
    const bad = WIZARD_STEPS.findIndex(s => !(s.id === 'calendario' && draft.cal_omitir) && !stepIsValid(s.id, draft));
    if (bad >= 0) {
      toast({ kind: 'warn', title: 'Falta información', desc: `Revisa el paso "${WIZARD_STEPS[bad].title}".` });
      setDir(-1); setStepIdx(bad);
      return;
    }
    setSubmitError(false);
    setSubmitting(true);
    try {
      const res = await api.save<OnboardingSaveResponse>({ locationId: loc, ...toPayload(draft, WIZARD_STEPS.map(s => s.id)), formulario_completo: true });
      const final = res.logoUrl ? { ...draft, logoName: res.logoUrl, logoBase64: undefined } : draft;
      setDraft(final);
      const { logoBase64: _b, ...formData } = final;
      setForm(formData as unknown as Parameters<typeof setForm>[0]);
      setStep('form', true);
      try { localStorage.removeItem(draftKey(loc)); } catch { /* nada */ }
      void qc.invalidateQueries({ queryKey: ['onboarding-load', loc] });
      setConfirmed(true);
      fireConfetti();
      toast({ kind: 'ok', title: 'Información enviada', desc: 'Estamos configurando tu cuenta y tu calendario.' });
    } catch (e) {
      setSubmitError(true);
      toast({ kind: 'warn', title: 'No pudimos enviar el formulario', desc: (e as Error).message });
    } finally {
      setSubmitting(false);
    }
  };

  const pct = confirmed ? 100 : Math.round((stepIdx / WIZARD_STEPS.length) * 100);

  const pickOrOther = (field: string, otherId: string) => (v: string) => {
    const isOther = v === otherId;
    setOtro(o => ({ ...o, [field]: isOther }));
    update(field, isOther ? '' : v);
    setTouched(t => ({ ...t, [field]: true }));
    setErrors(e => ({ ...e, [field]: isOther ? null : validate(field, v) }));
  };
  const problemaId = otro.problema ? '__otro_p' : (PROB_PRESETS.includes(draft.problema) ? draft.problema : '');
  const difId      = otro.diferenciador ? '__otro_d' : (DIF_PRESETS.includes(draft.diferenciador) ? draft.diferenciador : '');
  const objId      = otro.objecion ? '__otro_o' : (OBJ_PRESETS.includes(draft.objecion) ? draft.objecion : '');
  const rubroId    = otro.rubro ? 'otro' : RUBROS.find(r => r.label === draft.rubro)?.id;
  const calId      = otro.cal_nombre ? '__otro' : (CAL_PRESETS.includes(draft.cal_nombre) ? draft.cal_nombre : '');

  return (
    <DetailLayout step={step} navegacion={false}>
      {!confirmed ? (
        <>
          <div ref={topRef} className="scroll-mt-24" />
          <WizardProgress steps={WIZARD_STEPS} current={stepIdx} pct={pct} onJump={i => { if (i < stepIdx) { setDir(-1); setStepIdx(i); } }} />

          {inReview ? (
            <ReviewScreen
              draft={draft}
              onBack={() => { setDir(-1); setStepIdx(WIZARD_STEPS.length - 1); }}
              onSubmit={submit}
              onEdit={i => { setDir(-1); setStepIdx(i); }}
              submitting={submitting}
              submitError={submitError}
            />
          ) : (
            <>
              <div className="relative mt-10" style={{ minHeight: 480 }}>
                <div key={stepIdx} className={`fade-in ${dir > 0 ? 'slide-in-right' : 'slide-in-left'}`}>
                  <StepHeader num={`0${stepIdx + 1}`} total={WIZARD_STEPS.length} title={currentStep.title} desc={currentStep.desc} />

                  {/* IDENTIDAD */}
                  {currentStep.id === 'identidad' && loading && <FormSkeleton kind="identidad" />}
                  {currentStep.id === 'identidad' && !loading && (
                    <div className="grid md:grid-cols-2 gap-5 mt-8">
                      <FloatingInput label="Nombre de la empresa" value={draft.empresa} onChange={v => update('empresa', v)} onBlur={() => blur('empresa')} error={touched.empresa && errors.empresa} touched={touched.empresa} required />
                      <div className="md:col-span-2">
                        <ChipGroup
                          label="Rubro o sector"
                          required
                          options={RUBROS}
                          selectedId={rubroId}
                          onChange={v => {
                            const isOther = v === 'otro';
                            setOtro(o => ({ ...o, rubro: isOther }));
                            update('rubro', isOther ? '' : (RUBROS.find(r => r.id === v)?.label || v));
                            setTouched(t => ({ ...t, rubro: !isOther }));
                            setErrors(e => ({ ...e, rubro: null }));
                          }}
                          error={touched.rubro && errors.rubro}
                        />
                        {otro.rubro && (
                          <div className="mt-3" data-field="rubro">
                            <FloatingInput label="¿Cuál es tu sector?" value={draft.rubro} onChange={v => update('rubro', v)} onBlur={() => blur('rubro')} error={touched.rubro && errors.rubro} touched={touched.rubro} required />
                          </div>
                        )}
                      </div>
                      <FloatingTextarea full label="Producto o servicio principal" value={draft.producto} onChange={v => update('producto', v)} onBlur={() => blur('producto')} error={touched.producto && errors.producto} touched={touched.producto} required rows={3} />
                      <FloatingTextarea full label="Público objetivo" value={draft.publico} onChange={v => update('publico', v)} onBlur={() => blur('publico')} error={touched.publico && errors.publico} touched={touched.publico} required rows={3} />
                    </div>
                  )}

                  {/* PROPUESTA */}
                  {currentStep.id === 'propuesta' && (
                    <div className="mt-8 space-y-8">
                      <div className="space-y-3">
                        <ChipGroup
                          label="¿Cuál es el mayor problema que resuelves?"
                          options={[...PROB_PRESETS.map(l => ({ id: l, label: l })), { id: '__otro_p', label: 'Otro' }]}
                          selectedId={problemaId}
                          onChange={pickOrOther('problema', '__otro_p')}
                          variant="contacto"
                        />
                        {otro.problema && (
                          <FloatingInput label="Describe el problema" value={draft.problema} onChange={v => update('problema', v)} onBlur={() => blur('problema')} touched={touched.problema} />
                        )}
                      </div>
                      <FloatingTextarea
                        label="¿Qué logra tu cliente después de trabajar contigo?"
                        value={draft.resultado}
                        onChange={v => update('resultado', v)}
                        onBlur={() => blur('resultado')}
                        error={touched.resultado && errors.resultado}
                        touched={touched.resultado}
                        required
                        rows={2}
                        placeholder="Ej: En 90 días duplican sus leads sin aumentar su presupuesto de pauta"
                      />
                      <div className="space-y-3">
                        <ChipGroup
                          label="¿Qué te hace diferente a la competencia?"
                          options={[...DIF_PRESETS.map(l => ({ id: l, label: l })), { id: '__otro_d', label: 'Otro' }]}
                          selectedId={difId}
                          onChange={pickOrOther('diferenciador', '__otro_d')}
                          variant="contacto"
                        />
                        {otro.diferenciador && (
                          <FloatingInput label="Tu diferenciador" value={draft.diferenciador} onChange={v => update('diferenciador', v)} onBlur={() => blur('diferenciador')} touched={touched.diferenciador} />
                        )}
                      </div>
                      <div className="space-y-3">
                        <ChipGroup
                          label="¿Por qué un cliente duda en contratarte?"
                          options={[...OBJ_PRESETS.map(l => ({ id: l, label: l })), { id: '__otro_o', label: 'Otro' }]}
                          selectedId={objId}
                          onChange={pickOrOther('objecion', '__otro_o')}
                          variant="contacto"
                        />
                        {otro.objecion && (
                          <FloatingInput label="La principal objeción" value={draft.objecion} onChange={v => update('objecion', v)} onBlur={() => blur('objecion')} touched={touched.objecion} />
                        )}
                      </div>
                      <ChipGroup
                        label="¿Qué quieres que haga el cliente cuando esté listo?"
                        required
                        options={[
                          { id: 'Agendar una llamada',   label: 'Agendar una llamada' },
                          { id: 'Solicitar una demo',    label: 'Solicitar una demo' },
                          { id: 'Comprar directamente',  label: 'Comprar directamente' },
                          { id: 'Escribir por WhatsApp', label: 'Escribir por WhatsApp' },
                          { id: 'Visitar mi sitio web',  label: 'Visitar mi sitio web' },
                        ]}
                        selectedId={draft.cta}
                        onChange={v => { update('cta', v); setTouched(t => ({ ...t, cta: true })); setErrors(e => ({ ...e, cta: null })); }}
                        error={touched.cta && errors.cta}
                        variant="contacto"
                      />
                    </div>
                  )}

                  {/* VOZ */}
                  {currentStep.id === 'voz' && loading && <FormSkeleton kind="voz" />}
                  {currentStep.id === 'voz' && !loading && (
                    <div className="mt-8 space-y-8">
                      <ChipGroup
                        label="Tono de comunicación"
                        required
                        options={TONOS}
                        selectedId={draft.tono}
                        onChange={v => { update('tono', v); setTouched(t => ({ ...t, tono: true })); setErrors(e => ({ ...e, tono: null })); }}
                        error={touched.tono && errors.tono}
                        variant="tone"
                      />
                      <div className="grid md:grid-cols-2 gap-5">
                        <FloatingColor label="Color primario" value={draft.primary} onChange={v => update('primary', v)} onBlur={() => blur('primary')} touched={touched.primary} />
                        <FloatingColor label="Color secundario" value={draft.secondary} onChange={v => update('secondary', v)} onBlur={() => blur('secondary')} touched={touched.secondary} />
                        <div className="md:col-span-2">
                          <LogoDropWizard fileName={draft.logoName} onChange={(name, base64) => { update('logoName', name); update('logoBase64', base64); }} />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* CONTACTO */}
                  {currentStep.id === 'contacto' && loading && <FormSkeleton kind="contacto" />}
                  {currentStep.id === 'contacto' && !loading && (
                    <div className="grid md:grid-cols-2 gap-5 mt-8">
                      <FloatingInput label="Teléfono de contacto" type="tel" value={draft.telefono} onChange={v => update('telefono', v)} onBlur={() => blur('telefono')} error={touched.telefono && errors.telefono} touched={touched.telefono} required />
                      <FloatingInput label="Email del negocio" type="email" value={draft.email} onChange={v => update('email', v)} onBlur={() => blur('email')} error={touched.email && errors.email} touched={touched.email} required />
                      <FloatingInput full label="Sitio web" value={draft.web} onChange={v => update('web', v)} onBlur={() => blur('web')} error={touched.web && errors.web} touched={touched.web} placeholder="https://" />
                    </div>
                  )}

                  {/* CANALES */}
                  {currentStep.id === 'canales' && loading && <FormSkeleton kind="canales" />}
                  {currentStep.id === 'canales' && !loading && (
                    <div className="grid md:grid-cols-2 gap-5 mt-8">
                      <FloatingInput label="Instagram" value={draft.instagram} onChange={v => update('instagram', v)} onBlur={() => blur('instagram')} touched={touched.instagram} placeholder="@tu_cuenta" />
                      <FloatingInput label="Facebook" value={draft.facebook} onChange={v => update('facebook', v)} onBlur={() => blur('facebook')} touched={touched.facebook} placeholder="URL de tu página" />
                      <FloatingInput label="WhatsApp de negocio" type="tel" value={draft.whats} onChange={v => update('whats', v)} onBlur={() => blur('whats')} touched={touched.whats} />
                      <FloatingInput label="Link de Zoom / Meet" value={draft.meet} onChange={v => update('meet', v)} onBlur={() => blur('meet')} touched={touched.meet} placeholder="https://" />
                    </div>
                  )}

                  {/* CALENDARIO */}
                  {currentStep.id === 'calendario' && (
                    <div className="mt-6 space-y-8">
                      <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] font-medium text-ink-500 bg-paper-100 border hairline rounded-full px-3 py-1">Opcional</span>

                      <div className="space-y-3">
                        <ChipGroup
                          label="¿Cómo se llamará esta cita?"
                          options={[
                            { id: 'Consulta gratuita',      label: 'Consulta gratuita' },
                            { id: 'Demo del producto',      label: 'Demo del producto' },
                            { id: 'Asesoría inicial',       label: 'Asesoría inicial' },
                            { id: 'Reunión de seguimiento', label: 'Reunión de seguimiento' },
                            { id: '__otro',                 label: 'Otro' },
                          ]}
                          selectedId={calId}
                          onChange={pickOrOther('cal_nombre', '__otro')}
                          variant="contacto"
                        />
                        {otro.cal_nombre && (
                          <FloatingInput label="Nombre personalizado de la cita" value={draft.cal_nombre} onChange={v => update('cal_nombre', v)} onBlur={() => blur('cal_nombre')} touched={touched.cal_nombre} error={touched.cal_nombre && errors.cal_nombre} />
                        )}
                      </div>

                      <ChipGroup
                        label="¿Cuánto dura cada cita?"
                        options={[
                          { id: '15', label: '15 min' },
                          { id: '30', label: '30 min' },
                          { id: '45', label: '45 min' },
                          { id: '60', label: '60 min' },
                          { id: '90', label: '90 min' },
                        ]}
                        selectedId={draft.cal_duracion}
                        onChange={v => update('cal_duracion', v)}
                        variant="chips5"
                      />

                      <ChipGroup
                        label="¿Dónde se reúnen con el cliente?"
                        options={[
                          { id: 'googlemeet', label: 'Google Meet',        desc: 'Videollamada vía Google' },
                          { id: 'zoom',       label: 'Zoom',               desc: 'Videollamada vía Zoom' },
                          { id: 'teams',      label: 'Microsoft Teams',    desc: 'Videollamada vía Teams' },
                          { id: 'telefono',   label: 'Llamada telefónica', desc: 'Sin video, solo llamada' },
                          { id: 'presencial', label: 'Presencial',         desc: 'En persona, sin video' },
                        ]}
                        selectedId={draft.cal_reunion}
                        onChange={v => update('cal_reunion', v)}
                        variant="tone"
                      />

                      <ChipGroup
                        label="¿Cuántas citas máximo quieres al día?"
                        options={[
                          { id: '0',  label: 'Sin límite' },
                          { id: '3',  label: '3' },
                          { id: '5',  label: '5' },
                          { id: '8',  label: '8' },
                          { id: '10', label: '10' },
                        ]}
                        selectedId={draft.cal_max_dia}
                        onChange={v => update('cal_max_dia', v)}
                        variant="chips5"
                      />

                      <ChipGroup
                        label="¿Pueden tus clientes reagendar o cancelar solos?"
                        options={[
                          { id: 'si', label: 'Sí, sin problema', desc: 'Se gestionan solos sin escribirte' },
                          { id: 'no', label: 'No, me contactan',  desc: 'Deben escribirte para cualquier cambio' },
                        ]}
                        selectedId={draft.cal_gestion}
                        onChange={v => update('cal_gestion', v)}
                        variant="tone"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Nav buttons */}
              <div className="mt-10 pt-6 border-t hairline flex items-center justify-between gap-4">
                <Btn kind="ghost" onClick={back} disabled={stepIdx === 0 || busy} icon={<IconArrowLeft size={16} />}>
                  Atrás
                </Btn>
                <div className={`text-xs min-h-[20px] ${currentStep.id === 'calendario' ? '' : 'hidden sm:block'}`}>
                  {currentStep.id === 'calendario' ? (
                    <Btn kind="ghost" size="sm" onClick={skipCalendar} disabled={busy} iconRight={<IconArrowRight size={14} />}>
                      Omitir este paso
                    </Btn>
                  ) : saveState === 'saving' ? (
                    <span className="inline-flex items-center gap-2 text-ink-500">
                      <span className="inline-block w-3.5 h-3.5 rounded-full border-2 border-paper-300 border-t-gold-400 animate-spin" />
                      Guardando…
                    </span>
                  ) : saveState === 'saved' ? (
                    <span className="inline-flex items-center gap-1.5 text-emerald-700 fade-in">
                      <IconCheck size={13} stroke={2.5} /> Guardado
                    </span>
                  ) : saveState === 'error' ? (
                    <span className="inline-flex items-center gap-1.5 text-warn fade-in">
                      <IconAlert size={12} stroke={2.5} /> No se pudo guardar
                    </span>
                  ) : (
                    <span className="text-ink-500">
                      Paso <span className="font-mono text-navy-900">{stepIdx + 1}</span> de {WIZARD_STEPS.length}
                    </span>
                  )}
                </div>
                <Btn
                  kind="gold"
                  onClick={next}
                  disabled={busy}
                  size="lg"
                  icon={saveState === 'saving' ? (
                    <span className="inline-block w-3.5 h-3.5 rounded-full border-2 border-navy-900/30 border-t-navy-900 animate-spin" />
                  ) : null}
                  iconRight={saveState === 'saving' ? null : (isLast ? <IconCheck size={16} stroke={2.5} /> : <IconArrowRight size={16} />)}
                >
                  {saveState === 'saving' ? 'Guardando…' : (isLast ? 'Revisar y confirmar' : 'Siguiente')}
                </Btn>
              </div>
            </>
          )}
        </>
      ) : (
        <SuccessScreen draft={draft} onDone={() => navigate(portalPath(loc))} onNext={() => navigate(portalPath(loc, (siguientePendiente(useOnboardingStore.getState().steps, 'form') ?? STEPS_META.gmail).route))} siguiente={(siguientePendiente(useOnboardingStore.getState().steps, 'form') ?? STEPS_META.gmail).title} />
      )}
    </DetailLayout>
  );
}
