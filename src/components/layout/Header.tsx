import { useOnboardingStore } from '../../store/onboardingStore';
import React from 'react';
import { IconClock } from '../ui/icons';

interface HeaderProps {
  locationId: string;
  businessName: string;
  contactName: string;
  logoEmpresa: string;
  progress: { done: number; total: number };
  loading: boolean;
}

export function Header({ locationId, businessName, contactName, logoEmpresa, progress, loading }: HeaderProps) {
  const { done, total } = progress;
  const pct = total ? Math.round((done / total) * 100) : 0;

  const loadedAt = useOnboardingStore(st => st.loadedAt);
  return (
    <header className="text-paper-50 relative">
      <div className="max-w-6xl mx-auto px-6 lg:px-10 relative">
        <div className="flex items-center justify-between py-4 border-b border-white/10">
          <a href={`#/${locationId}`} className="flex items-center gap-3 group">
            <img src="/assets/marcelo-logo.png" alt="Marcelo" className="w-14 h-14 object-contain" />
            <div className="leading-tight">
              <div className="font-serif text-[18px] text-paper-50">Marcelo <span className="italic text-gold-300">CRM</span></div>
              <div className="text-[10px] uppercase tracking-[0.14em] text-paper-300/70">Portal de onboarding</div>
            </div>
          </a>
          <div className="hidden md:flex items-center gap-3 text-xs text-paper-300/80">
            <span className="font-mono">{locationId}</span>
            <span className="w-1 h-1 rounded-full bg-paper-300/40" />
            {loadedAt && <span className="flex items-center gap-1.5"><IconClock size={12} /> Actualizado {loadedAt.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })}</span>}
          </div>
        </div>

        <div className="py-12 lg:py-20 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 subir">
            <div className="flex gap-6">
              <div>
                <div className="text-xs uppercase tracking-[0.18em] text-gold-300 mb-3">Hola, {contactName}</div>
                <h1 className="font-serif text-[44px] sm:text-[56px] lg:text-[72px] leading-[1] text-paper-50">
                  Conectemos <span className="italic text-gold-300">{businessName || 'la empresa'}</span><br />
                  con las herramientas correctas.
                </h1>
                <p className="mt-5 text-paper-300/90 text-[15px] max-w-xl leading-relaxed">
                  Cinco pasos rápidos para dejar tu CRM listo: integraciones con tus canales de comunicación, fuentes de leads y presencia web. La mayoría toma menos de 5 minutos.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 subir" style={{ animationDelay: '120ms' }}>
            {logoEmpresa && logoEmpresa.startsWith('http') && (
              <div className="flex justify-center mb-4">
                <div className="bg-white/10 border border-white/20 rounded-2xl p-4 backdrop-blur-md inline-flex items-center justify-center shadow-[0_20px_60px_-20px_rgba(0,0,0,0.8)]">
                  <img src={logoEmpresa} alt="Logo empresa" className="w-28 h-28 object-contain" />
                </div>
              </div>
            )}
            <div className="borde-dorado rounded-3xl bg-navy-900/60 backdrop-blur-xl p-6 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.8)]">
              <div className="flex items-center gap-6">
                <div className="relative w-28 h-28 flex-shrink-0">
                  <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                    <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="9" />
                    <circle cx="60" cy="60" r="52" fill="none" stroke="url(#anillo)" strokeWidth="9" strokeLinecap="round"
                      strokeDasharray={2 * Math.PI * 52} strokeDashoffset={loading ? 2 * Math.PI * 52 : 2 * Math.PI * 52 * (1 - pct / 100)}
                      style={{ transition: 'stroke-dashoffset 1.4s cubic-bezier(.22,1,.36,1) .3s', filter: 'drop-shadow(0 0 8px rgba(227,192,106,0.55))' }} />
                    <defs><linearGradient id="anillo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F6E9C9" /><stop offset="1" stopColor="#B68436" /></linearGradient></defs>
                  </svg>
                  <div className="absolute inset-0 grid place-items-center">
                    {loading ? <div className="skeleton h-7 w-12" /> : <span className="font-serif text-4xl text-paper-50 num-pill">{pct}<span className="text-xl text-gold-300">%</span></span>}
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] uppercase tracking-[0.16em] text-paper-300/70">Progreso general</div>
                  <div className="mt-1 font-serif text-2xl text-paper-50">
                    {loading ? '…' : done === total ? '¡Todo listo!' : <>{done} de {total} pasos</>}
                  </div>
                  <div className="mt-3 flex gap-1.5">
                    {Array.from({ length: total }).map((_, i) => (
                      <div key={i} className={`h-1.5 w-7 rounded-full transition-colors duration-500 ${i < done ? 'bg-gold-300 shadow-[0_0_10px_rgba(227,192,106,0.7)]' : 'bg-white/10'}`} style={{ transitionDelay: `${300 + i * 120}ms` }} />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
