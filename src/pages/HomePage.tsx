import React, { useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useOnboardingStore } from '../store/onboardingStore';
import { useOnboardingLoad } from '../hooks/useOnboardingLoad';
import { STEPS_META } from '../constants/steps';
import { Header } from '../components/layout/Header';
import { SiteFooter } from '../components/layout/SiteFooter';
import { SkeletonChecklist } from '../components/shared/SkeletonChecklist';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Btn } from '../components/ui/Btn';
import { StatusIcon } from '../components/ui/StatusIcon';
import { IconArrowRight, IconSpark } from '../components/ui/icons';
import type { StepMeta } from '../types/onboarding';
import { ASSISTANT_ENABLED } from '../lib/location';
import { siguientePendiente } from '../lib/recorrido';

function StepCard({ meta, status, delay = 0, siguiente = false }: { meta: StepMeta; status: boolean | 'error' | null; delay?: number; siguiente?: boolean }) {
  const navigate = useNavigate();
  const { locationId } = useParams<{ locationId: string }>();
  const Icon = meta.icon;
  const statusLabel = status === true ? 'Completado' : status === 'error' ? 'Requiere atención' : meta.required ? 'Requerido' : 'Opcional';
  const statusTone = (status === true ? 'ok' : status === 'error' ? 'warn' : meta.required ? 'navy' : 'neutral') as 'ok' | 'warn' | 'navy' | 'neutral';
  const stateClasses = status === true
    ? 'bg-white border-ok/20'
    : status === 'error' ? 'bg-white border-warn/30' : 'bg-white';

  return (
    <Card
      as="button"
      onClick={() => navigate(`/${locationId}/${meta.route}`)}
      hover
      style={{ animationDelay: `${delay}ms` }}
      className={`tarjeta-luz subir w-full text-left p-5 flex items-center gap-5 group rounded-2xl transition-all duration-300 hover:-translate-y-0.5 ${stateClasses} ${siguiente ? '!border-gold-300/70 shadow-[0_0_0_1px_rgba(227,192,106,0.35),0_20px_50px_-24px_rgba(227,192,106,0.55)]' : ''}`}
    >
      <div className="flex items-center gap-4 flex-1 min-w-0">
        <div className="flex flex-col items-center gap-2 flex-shrink-0">
          <StatusIcon status={status} />
          <span className="text-[10px] font-mono text-ink-500 num-pill">0{meta.idx}</span>
        </div>
        <div className="w-px self-stretch vert-dash" />
        <div className="w-12 h-12 rounded-xl bg-paper-100 text-navy-900 grid place-items-center flex-shrink-0 group-hover:bg-gold-100 group-hover:scale-110 transition-all duration-300">
          <Icon size={20} />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-medium text-[15px] text-navy-900">{meta.title}</span>
            <Badge tone={statusTone} size="sm">{statusLabel}</Badge>
            {siguiente && <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-300 text-navy-900 text-[10px] font-semibold uppercase tracking-[0.1em] px-2 py-0.5"><span className="w-1.5 h-1.5 rounded-full bg-navy-900 animate-pulse" />Sigue aquí</span>}
          </div>
          <div className="text-sm text-ink-500 mt-0.5 truncate">{meta.desc}</div>
        </div>
      </div>
      <div className="flex items-center gap-2 text-ink-500 group-hover:text-navy-900 transition-colors flex-shrink-0">
        <span className="hidden sm:inline text-xs">{status === true ? 'Ver detalles' : 'Configurar'}</span>
        <span className="grid place-items-center w-8 h-8 rounded-full border border-white/10 group-hover:border-gold-300/60 group-hover:bg-gold-300 group-hover:text-navy-900 transition-all duration-300"><IconArrowRight size={15} /></span>
      </div>
    </Card>
  );
}

export default function HomePage() {
  const navigate = useNavigate();
  const { locationId } = useParams<{ locationId: string }>();
  const state = useOnboardingStore();

  const query = useOnboardingLoad();
  const loading = query.isLoading;

  const blocks = useMemo(() => {
    const grouped: Record<string, StepMeta[]> = {};
    Object.values(STEPS_META).forEach(m => {
      grouped[m.block] = grouped[m.block] || [];
      grouped[m.block].push(m);
    });
    return Object.entries(grouped);
  }, []);

  const requiredKeys = Object.values(STEPS_META).filter(m => m.required).map(m => m.key);
  const done = Object.values(STEPS_META).filter(m => state.steps[m.key] === true).length;
  const total = Object.keys(STEPS_META).length;

  const allRequiredDone = requiredKeys.every(k => state.steps[k] === true);

  // Siguiente paso del recorrido guiado (incluye el opcional al final).
  const nextPending = useMemo(() => siguientePendiente(state.steps), [state.steps]);

  return (
    <div>
      <Header
        locationId={locationId ?? state.locationId}
        businessName={state.businessName}
        contactName={state.contactName}
        logoEmpresa={state.form?.logoName || ''}
        progress={{ done, total }}
        loading={loading}
      />
      <main className="max-w-6xl mx-auto px-6 lg:px-10 py-12 lg:py-16">
        {/* intro row */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10 pb-6 border-b hairline">
          <div>
            <div className="text-[11px] uppercase tracking-[0.18em] text-ink-500 mb-2">Tu checklist</div>
            <h2 className="font-serif text-3xl lg:text-4xl text-navy-900">{total} pasos para activar tu cuenta</h2>
          </div>
          {nextPending && (
            <Btn
              kind="gold"
              size="lg"
              className="brillo rounded-xl shadow-[0_12px_30px_-10px_rgba(227,192,106,0.6)]"
              onClick={() => navigate(`/${locationId}/${nextPending.route}`)}
              iconRight={<IconArrowRight size={16} />}
            >
              {done === 0 ? 'Comenzar recorrido guiado' : `Continuar: ${nextPending.title.replace(/^Conectar /, '')}`}
            </Btn>
          )}
          {!nextPending && <Badge tone="ok" size="md">¡Onboarding completo!</Badge>}
        </div>

        {loading ? <SkeletonChecklist /> : (
          <div className="space-y-12 fade-in">
            {blocks.map(([blockName, items], bi) => (
              <section key={blockName} className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
                <div className="lg:col-span-3 subir" style={{ animationDelay: `${bi * 90}ms` }}>
                  <div className="flex items-start gap-3">
                    <div className="font-serif text-5xl text-transparent bg-clip-text bg-gradient-to-b from-gold-200 to-gold-500 leading-none num-pill">0{bi + 1}</div>
                    <div>
                      <div className="text-[11px] uppercase tracking-[0.18em] text-ink-500">Bloque</div>
                      <div className="font-serif text-xl text-navy-900 mt-0.5">{blockName}</div>
                    </div>
                  </div>
                </div>
                <div className="lg:col-span-9 space-y-3 min-w-0">
                  {items.map(meta => (
                    <StepCard key={meta.key} meta={meta} delay={80 + meta.idx * 90} siguiente={nextPending?.key === meta.key} status={state.steps[meta.key] as boolean | 'error' | null} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        {/* CRM ready banner — only when all 4 required steps are complete */}
        {!loading && allRequiredDone && ASSISTANT_ENABLED && (
          <div className="mt-12 fade-in">
            <button
              onClick={() => navigate(`/${locationId}/asistente`)}
              className="w-full relative overflow-hidden rounded-2xl bg-navy-900 text-paper-50 noise group transition-shadow hover:shadow-cardHover"
            >
              <div className="absolute inset-0 grid-bg opacity-40" />
              <div className="relative flex flex-col md:flex-row md:items-center gap-6 px-8 py-7">
                <div className="w-16 h-16 rounded-xl bg-white/5 border border-white/10 overflow-hidden flex-shrink-0 p-1.5">
                  <img src="/assets/marcelo-logo.png" alt="Marcelo" className="w-full h-full object-contain" />
                </div>
                <div className="flex-1 text-left">
                  <div className="text-[11px] uppercase tracking-[0.18em] text-gold-300 mb-1">Tu CRM está listo</div>
                  <div className="font-serif text-2xl lg:text-[28px] leading-tight">
                    Habla con tu asistente
                  </div>
                  <p className="text-paper-300/80 text-sm mt-1.5">
                    Marcelo ya tiene acceso a tu pipeline, leads y calendario. Empieza a consultar.
                  </p>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <div className="flex items-center gap-1.5 text-xs text-ok bg-okbg/20 border border-ok/20 rounded-full px-3 py-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-ok" />
                    CRM activo
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-gold-400 text-navy-900 grid place-items-center group-hover:bg-gold-300 transition-colors">
                    <IconArrowRight size={18} />
                  </div>
                </div>
              </div>
            </button>
          </div>
        )}

        {/* Footer note */}
        <div className="mt-16 pt-8 border-t hairline flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-start gap-3 text-sm text-ink-500">
            <div className="mt-0.5 w-7 h-7 rounded-md bg-paper-100 grid place-items-center flex-shrink-0">
              <IconSpark size={14} />
            </div>
            <div>
              <div className="text-ink-700">Tu avance se guarda automáticamente</div>
              <div className="text-xs text-ink-500 mt-0.5">
                Puedes cerrar esta página y continuar después desde el mismo enlace.
                {state.loadedAt && <> Actualizado: {state.loadedAt.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })}.</>}
              </div>
            </div>
          </div>
          <div className="text-xs text-ink-500 font-mono">{locationId ?? state.locationId}</div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
