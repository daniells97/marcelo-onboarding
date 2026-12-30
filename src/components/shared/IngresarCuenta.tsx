import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { IconArrowRight, IconCheck, IconClock, IconGlobe, IconSpark, IconEdit } from '../ui/icons';
import { FondoInteractivo } from './FondoInteractivo';
import { api, ApiError } from '../../lib/api';
import { CRM_BASE, supportUrl } from '../../lib/location';

const RECORDAR = 'onboarding:ultimo-loc';

/** Acepta el ID solo o cualquier enlace del CRM que lo contenga (…/location/<ID>/…). */
export function extraerId(texto: string): string | null {
  const t = texto.trim();
  const enUrl = t.match(/location\/([A-Za-z0-9]{10,40})/) || t.match(/[?&]loc=([A-Za-z0-9]{10,40})/);
  if (enUrl) return enUrl[1];
  const solo = t.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, '');
  return /^[A-Za-z0-9]{10,40}$/.test(solo) ? solo : null;
}

const EJEMPLO = 'aB12cD34eF56gH78iJ90';
const aparecer = (d = 0) => ({ initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6, delay: d, ease: [0.22, 1, 0.36, 1] } });

const PASOS = [
  { icon: IconEdit, t: 'Cuéntanos de tu negocio', d: 'Marca, colores y redes en unos minutos.' },
  { icon: IconClock, t: 'Conecta tu calendario', d: 'Tus clientes agendan sin escribirte.' },
  { icon: IconSpark, t: 'Activa tu primera automatización', d: 'Y recibe una guía hecha para tu negocio.' },
];

/** Ilustración de Configuración → Perfil de la empresa con el ID de ubicación. */
function MockConfiguracion() {
  return (
    <div className="rounded-xl border border-white/10 bg-navy-950/70 overflow-hidden text-[11px]">
      <div className="flex">
        <div className="w-24 sm:w-28 border-r border-white/10 p-2 space-y-1.5 text-paper-300/60">
          {['Panel', 'Contactos', 'Calendarios', 'Automatización'].map((x) => <div key={x} className="truncate px-1.5 py-1 text-paper-300/80">{x}</div>)}
          <motion.div className="rounded-md bg-gold-400/15 text-gold-200 px-1.5 py-1 font-medium" animate={{ opacity: [0.6, 1, 0.6] }} transition={{ duration: 2, repeat: Infinity }}>
            ⚙ Configuración
          </motion.div>
        </div>
        <div className="flex-1 p-3 min-w-0">
          <div className="text-paper-50 font-medium mb-2">Perfil de la empresa</div>
          <div className="text-paper-300/80 mb-1">Nombre de la empresa</div>
          <div className="h-6 rounded bg-white/5 mb-2.5" />
          <div className="text-gold-200 mb-1 font-medium">ID de ubicación</div>
          <div className="relative flex items-center gap-2 rounded border border-gold-300/60 bg-gold-300/10 px-2 h-7 font-mono text-paper-50">
            <span className="truncate">{EJEMPLO}</span>
            <span className="ml-auto shrink-0 rounded bg-gold-300 text-navy-900 px-1.5 py-0.5 text-[10px] font-semibold">Copiar</span>
            <motion.span className="absolute -inset-1 rounded border-2 border-gold-300" animate={{ opacity: [0, 0.9, 0], scale: [0.98, 1.02, 0.98] }} transition={{ duration: 2, repeat: Infinity }} />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Ilustración de la barra de direcciones con el ID resaltado. */
function MockEnlace() {
  return (
    <div className="rounded-xl border border-white/10 bg-navy-950/70 p-3">
      <div className="flex items-center gap-1.5 mb-2.5">
        {['bg-red-400/70', 'bg-yellow-400/70', 'bg-green-400/70'].map((c) => <span key={c} className={`h-2 w-2 rounded-full ${c}`} />)}
      </div>
      <div className="flex items-center gap-2 rounded-lg bg-white/5 px-3 py-2 font-mono text-[11px] text-paper-300/70 break-all">
        <IconGlobe size={13} className="shrink-0" />
        <span>
          {CRM_BASE.replace(/^https?:\/\//, '')}/v2/location/
          <motion.span className="rounded px-0.5 text-navy-900 font-semibold" animate={{ backgroundColor: ['rgba(227,192,106,0.35)', 'rgba(227,192,106,1)', 'rgba(227,192,106,0.35)'] }} transition={{ duration: 2.2, repeat: Infinity }}>
            {EJEMPLO}
          </motion.span>
          /dashboard
        </span>
      </div>
      <p className="mt-2 text-[11px] text-paper-300/60">Puedes pegar el enlace completo: nosotros sacamos el ID.</p>
    </div>
  );
}

/** Pantalla para quien entra a onboarding.marcelocrm.com sin el ID de su cuenta en el enlace. */
export function IngresarCuenta() {
  const [valor, setValor] = useState(() => localStorage.getItem(RECORDAR) ?? '');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const [tab, setTab] = useState<'config' | 'enlace'>('config');
  const detectado = extraerId(valor);
  const desdeEnlace = !!detectado && detectado !== valor.trim();

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = extraerId(valor);
    if (!id) {
      setError('Eso no parece un ID de cuenta. Es un código de unas 20 letras y números.');
      return;
    }
    setError('');
    setCargando(true);
    try {
      await api.load(id);
    } catch (err) {
      const estado = err instanceof ApiError ? (err.body as { estado?: string } | null)?.estado : undefined;
      // Cuentas que existen pero aún no están listas: que el portal muestre su aviso.
      if (estado !== 'snapshot_pendiente' && estado !== 'cuenta_inactiva' && estado !== 'sin_autorizacion') {
        setCargando(false);
        setError(estado === 'cuenta_no_encontrada'
          ? 'No encontramos una cuenta con ese ID. Revisa que lo hayas copiado completo.'
          : err instanceof Error ? err.message : 'No pudimos comprobar la cuenta. Intenta de nuevo.');
        return;
      }
    }
    localStorage.setItem(RECORDAR, id);
    window.location.href = `${window.location.pathname}?loc=${id}`;
  };

  return (
    <div className="relative isolate min-h-screen w-full overflow-x-hidden bg-navy-950 text-paper-50 flex items-center justify-center px-4 py-10 sm:px-8">
      <FondoInteractivo />
      <div className="w-full max-w-6xl grid grid-cols-1 gap-10 lg:gap-16 lg:grid-cols-[1fr_minmax(0,480px)] items-center">
        <section className="min-w-0 text-center lg:text-left">
          <motion.img {...aparecer(0)} src="/assets/marcelo-logo.png" alt="Marcelo CRM" className="h-14 w-14 object-contain mx-auto lg:mx-0" />
          <motion.p {...aparecer(0.08)} className="mt-6 text-[11px] uppercase tracking-[0.28em] text-gold-300">Onboarding Marcelo CRM</motion.p>
          <motion.h1 {...aparecer(0.16)} className="mt-3 font-serif text-[44px] leading-[1.02] sm:text-6xl lg:text-7xl">
            Tu CRM empieza <span className="italic text-gold-300">aquí.</span>
          </motion.h1>
          <motion.p {...aparecer(0.24)} className="mt-5 text-paper-300/80 text-base sm:text-lg max-w-md mx-auto lg:mx-0">
            En pocos pasos dejamos tu cuenta lista para captar, agendar y atender clientes de forma automática.
          </motion.p>
          <ul className="mt-8 hidden sm:grid gap-3 max-w-md mx-auto lg:mx-0 text-left">
            {PASOS.map(({ icon: Icon, t, d }, i) => (
              <motion.li key={t} {...aparecer(0.34 + i * 0.1)} whileHover={{ x: 6 }}
                className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-sm px-4 py-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gold-300/15 text-gold-300"><Icon size={18} /></span>
                <span>
                  <span className="block text-sm font-medium">{t}</span>
                  <span className="block text-xs text-paper-300/60">{d}</span>
                </span>
              </motion.li>
            ))}
          </ul>
        </section>

        <motion.section {...aparecer(0.2)} className="min-w-0 borde-dorado rounded-3xl bg-navy-900/70 backdrop-blur-xl shadow-[0_30px_80px_-20px_rgba(0,0,0,0.7)] p-6 sm:p-8">
          <h2 className="font-serif text-3xl">Abre tu onboarding</h2>
          <p className="mt-2 text-sm text-paper-300/75 leading-relaxed">
            Coloca el <strong className="text-paper-50">ID de tu cuenta</strong> de Marcelo CRM. Solo la primera vez: después lo recordamos.
          </p>

          <form onSubmit={enviar} className="mt-6" noValidate>
            <label htmlFor="loc" className="block text-[11px] font-medium uppercase tracking-[0.16em] text-paper-300/70 mb-2">ID de la cuenta</label>
            <div className="relative">
              <input
                id="loc"
                value={valor}
                onChange={(e) => { setValor(e.target.value); setError(''); }}
                placeholder="Pega aquí el ID o el enlace"
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                autoFocus
                aria-invalid={!!error}
                aria-describedby={error ? 'loc-error' : detectado ? 'loc-ok' : undefined}
                className={`w-full h-14 rounded-xl border bg-white/[0.06] pl-4 pr-12 font-mono text-[15px] text-paper-50 placeholder:text-paper-300/40 outline-none transition-all focus:bg-white/[0.09] focus:ring-4 ${error ? 'border-red-400/80 focus:ring-red-400/15' : detectado ? 'border-gold-300/80 focus:ring-gold-300/15' : 'border-white/15 focus:border-gold-300/70 focus:ring-gold-300/10'}`}
              />
              <AnimatePresence>
                {detectado && !error && (
                  <motion.span key="ok" initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0, opacity: 0 }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 grid h-7 w-7 place-items-center rounded-full bg-gold-300 text-navy-900">
                    <IconCheck size={15} stroke={2.5} />
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
            <div className="min-h-[24px] mt-2 text-sm">
              <AnimatePresence mode="wait">
                {error ? (
                  <motion.p key="e" id="loc-error" role="alert" initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: [0, -6, 6, -3, 0] }} exit={{ opacity: 0 }} className="text-red-300">{error}</motion.p>
                ) : desdeEnlace ? (
                  <motion.p key="d" id="loc-ok" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-gold-200">
                    ID detectado en el enlace: <span className="font-mono">{detectado}</span>
                  </motion.p>
                ) : null}
              </AnimatePresence>
            </div>
            <motion.button type="submit" disabled={cargando || !valor.trim()} whileHover={{ scale: 1.015 }} whileTap={{ scale: 0.98 }}
              className={`mt-2 w-full h-14 rounded-xl bg-gradient-to-r from-gold-400 via-gold-300 to-gold-400 text-navy-900 font-semibold flex items-center justify-center gap-2 shadow-[0_12px_30px_-10px_rgba(227,192,106,0.6)] disabled:opacity-70 disabled:cursor-not-allowed ${detectado && !cargando ? 'brillo' : ''}`}>
              {cargando ? (
                <><motion.span className="h-4 w-4 rounded-full border-2 border-navy-900/30 border-t-navy-900" animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }} /> Comprobando tu cuenta…</>
              ) : (<>Continuar <IconArrowRight size={17} /></>)}
            </motion.button>
          </form>

          <div className="mt-8">
            <p className="text-sm font-medium">¿Dónde encuentro el ID?</p>
            <div role="tablist" className="mt-3 grid grid-cols-2 gap-1 rounded-xl bg-white/[0.05] p-1 text-xs">
              {([['config', 'En Configuración'], ['enlace', 'Desde el enlace']] as const).map(([k, l]) => (
                <button key={k} role="tab" type="button" aria-selected={tab === k} onClick={() => setTab(k)}
                  className={`relative rounded-lg py-2 font-medium transition-colors ${tab === k ? 'text-navy-900' : 'text-paper-300/70 hover:text-paper-50'}`}>
                  {tab === k && <motion.span layoutId="tab-activa" className="absolute inset-0 rounded-lg bg-gold-300" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                  <span className="relative">{l}</span>
                </button>
              ))}
            </div>
            <AnimatePresence mode="wait">
              <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }} className="mt-4 space-y-3">
                {tab === 'config' ? (
                  <>
                    <ol className="space-y-1.5 text-sm text-paper-300/80">
                      <li><span className="text-gold-300 font-semibold mr-2">1</span>Entra a <a className="underline decoration-gold-300/60 underline-offset-2 text-paper-50" href={CRM_BASE} target="_blank" rel="noopener noreferrer">tu cuenta de Marcelo CRM</a>.</li>
                      <li><span className="text-gold-300 font-semibold mr-2">2</span>Abajo en el menú: <strong className="text-paper-50">Configuración</strong> → <strong className="text-paper-50">Perfil de la empresa</strong>.</li>
                      <li><span className="text-gold-300 font-semibold mr-2">3</span>Copia el <strong className="text-paper-50">ID de ubicación</strong> y pégalo arriba.</li>
                    </ol>
                    <MockConfiguracion />
                  </>
                ) : (
                  <>
                    <p className="text-sm text-paper-300/80">Con tu cuenta abierta, copia la dirección del navegador y pégala arriba.</p>
                    <MockEnlace />
                  </>
                )}
              </motion.div>
            </AnimatePresence>
            {supportUrl && (
              <p className="mt-4 text-xs text-paper-300/60">¿No lo encuentras? <a className="underline text-paper-50" href={supportUrl} target="_blank" rel="noopener noreferrer">Escríbenos por soporte</a>.</p>
            )}
          </div>
        </motion.section>
      </div>
    </div>
  );
}

export default IngresarCuenta;
