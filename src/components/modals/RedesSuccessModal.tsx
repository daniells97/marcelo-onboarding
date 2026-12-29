import React, { useEffect } from 'react';
import { Btn } from '../ui/Btn';
import { IconArrowRight } from '../ui/icons';
import { fireConfetti } from '../../lib/confetti';

interface RedesSuccessModalProps {
  pagina: string;
  logo: string;
  red: string;
  instagram: string;
  facebook: string;
  onClose: () => void;
  onNavigateWhatsapp: () => void;
  textoSiguiente?: string;
}

function IGIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

function FBIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878V14.89h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
    </svg>
  );
}

function buildRedUrl(red: string, instagram: string, facebook: string): string {
  const network = red.toLowerCase();
  if (network === 'instagram') {
    if (instagram.startsWith('http')) return instagram;
    const handle = instagram.replace('@', '');
    return handle ? `https://www.instagram.com/${handle}` : 'https://www.instagram.com/direct/inbox/';
  }
  if (facebook.startsWith('http')) return facebook;
  const handle = facebook.replace('@', '');
  return handle ? `https://www.facebook.com/${handle}` : 'https://www.facebook.com/messages/';
}

export function RedesSuccessModal({
  pagina,
  logo,
  red,
  instagram,
  facebook,
  onClose,
  onNavigateWhatsapp,
  textoSiguiente = 'Continuar',
}: RedesSuccessModalProps) {
  const isInstagram = red.toLowerCase() === 'instagram';
  const redNombre = isInstagram ? 'Instagram' : 'Facebook';
  const redUrl = buildRedUrl(red, instagram, facebook);

  useEffect(() => {
    fireConfetti();
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(10,19,34,0.92)' }}
    >
      <div
        className="bg-white rounded-2xl w-full max-w-lg overflow-hidden fade-in"
        style={{ boxShadow: '0 32px 80px -20px rgba(10,19,34,0.65)' }}
      >
        {/* ── Header navy ── */}
        <div style={{ background: '#0F1A2E', padding: '2.25rem 2rem 2rem', textAlign: 'center', position: 'relative' }}>
          {/* Gold shimmer top bar */}
          <div style={{
            position: 'absolute', top: 0, left: 0, right: 0, height: 3,
            background: 'linear-gradient(90deg,#B68436,#D4A14A,#F6E9C9,#D4A14A,#B68436)',
            backgroundSize: '200% auto', animation: 'sk 3s linear infinite',
          }} />

          {/* Verified badge */}
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            background: 'rgba(31,122,90,0.22)', border: '1px solid rgba(31,122,90,0.55)',
            borderRadius: 100, padding: '5px 14px', marginBottom: 18,
          }}>
            <svg width="10" height="10" viewBox="0 0 10 10">
              <circle cx="5" cy="5" r="5" fill="#1F7A5A" />
              <path d="M2.5 5l1.7 1.7 3-3" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span style={{ fontSize: 11, color: '#4ADE80', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              Conexión verificada ✓
            </span>
          </div>

          {/* Rocket */}
          <div style={{ fontSize: 54, lineHeight: 1, marginBottom: 14, filter: 'drop-shadow(0 4px 16px rgba(212,161,74,0.45))' }}>
            🚀
          </div>

          {/* Title */}
          <h2 style={{ fontSize: 26, color: '#FBFAF7', margin: '0 0 10px', lineHeight: 1.2, fontWeight: 600, fontFamily: '"Instrument Serif", Georgia, serif' }}>
            ¡Tu automatización está viva!
          </h2>

          {/* Subtitle */}
          <p style={{ fontSize: 14, color: 'rgba(251,250,247,0.65)', margin: 0, lineHeight: 1.6 }}>
            Acabamos de activar tu primera automatización de captación de leads.
          </p>
        </div>

        {/* ── Body ── */}
        <div style={{ padding: '1.75rem 2rem 2rem' }}>

          {/* Instruction box */}
          <div style={{
            background: 'linear-gradient(135deg, #FBF5E8 0%, #F6E9C9 55%, #FBF5E8 100%)',
            border: '2px solid rgba(212,161,74,0.55)',
            borderRadius: 14,
            padding: '1.5rem 1.5rem 1.25rem',
            marginBottom: '1.25rem',
            textAlign: 'center',
            position: 'relative',
            overflow: 'hidden',
          }}>
            {/* Decorative radial glows */}
            <div style={{ position: 'absolute', top: -40, right: -40, width: 120, height: 120, borderRadius: '50%', background: 'radial-gradient(circle, rgba(212,161,74,0.22) 0%, transparent 70%)', pointerEvents: 'none' }} />
            <div style={{ position: 'absolute', bottom: -40, left: -40, width: 120, height: 120, borderRadius: '50%', background: 'radial-gradient(circle, rgba(212,161,74,0.18) 0%, transparent 70%)', pointerEvents: 'none' }} />

            <p style={{ fontSize: 14, color: '#6B7280', margin: '0 0 14px', lineHeight: 1.6, position: 'relative' }}>
              📱 Ve a tu <strong style={{ color: '#0F1A2E' }}>{redNombre}</strong> y envía un DM con la palabra:
            </p>

            {/* MARCELO highlight */}
            <div style={{
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              padding: '10px 24px', borderRadius: 12,
              background: 'rgba(212,161,74,0.13)',
              border: '2px solid rgba(212,161,74,0.55)',
              marginBottom: 14,
              position: 'relative',
              filter: 'drop-shadow(0 4px 16px rgba(212,161,74,0.35))',
            }}>
              <span style={{
                fontSize: 40,
                fontWeight: 900,
                letterSpacing: '0.18em',
                fontFamily: 'Inter, system-ui, sans-serif',
                background: 'linear-gradient(135deg, #B68436 0%, #E3C06A 45%, #D4A14A 75%, #B68436 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                display: 'block',
                lineHeight: 1.1,
              }}>
                MARCELO
              </span>
            </div>

            <p style={{ fontSize: 13, color: '#6B7280', margin: 0, lineHeight: 1.6, position: 'relative' }}>
              En segundos verás cómo el sistema responde automáticamente y empieza a trabajar por ti.
            </p>
          </div>

          {/* Optional page indicator */}
          {pagina && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: 10,
              background: '#F5F3EC', borderRadius: 8, padding: '10px 14px',
              marginBottom: '1.25rem',
              borderLeft: '3px solid #1F7A5A',
            }}>
              {logo
                ? <img src={logo} alt="" style={{ width: 32, height: 32, borderRadius: 6, objectFit: 'cover', flexShrink: 0 }} />
                : <div style={{ width: 32, height: 32, borderRadius: 6, background: '#E6F2EC', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    {isInstagram ? <IGIcon /> : <FBIcon />}
                  </div>
              }
              <div>
                <p style={{ fontSize: 11, color: '#6B7280', margin: '0 0 1px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Página conectada</p>
                <p style={{ fontSize: 13, fontWeight: 600, color: '#1F7A5A', margin: 0 }}>{pagina}</p>
              </div>
            </div>
          )}

          {/* Buttons */}
          <div style={{ display: 'flex', gap: 8 }}>
            <Btn kind="outline" onClick={onNavigateWhatsapp}>
              {textoSiguiente}
            </Btn>
            <Btn
              kind="gold"
              size="lg"
              style={{ flex: 1, justifyContent: 'center' }}
              onClick={() => window.open(redUrl, '_blank')}
              icon={isInstagram ? <IGIcon /> : <FBIcon />}
              iconRight={<IconArrowRight size={16} />}
            >
              Ir a {redNombre}
            </Btn>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RedesSuccessModal;
