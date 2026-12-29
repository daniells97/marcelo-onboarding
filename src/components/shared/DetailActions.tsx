import React from 'react';
import { useMarkDone } from '../../hooks/useMarkDone';
import { useOnboardingStore } from '../../store/onboardingStore';
import { GmailSuccessModal } from '../modals/GmailSuccessModal';
import { RedesSuccessModal } from '../modals/RedesSuccessModal';
import { Btn } from '../ui/Btn';
import { IconCheck, IconAlert } from '../ui/icons';
import { SUPPORT_WHATSAPP, supportUrl } from '../../lib/location';
import type { StepKey } from '../../types/onboarding';

interface DetailActionsProps {
  stepKey: StepKey;
}

export function DetailActions({ stepKey }: DetailActionsProps) {
  const email = useOnboardingStore(s => s.form.email);
  const instagram = useOnboardingStore(s => s.form.instagram);
  const facebook = useOnboardingStore(s => s.form.facebook);
  const steps = useOnboardingStore(s => s.steps);
  const completed = steps[stepKey] === true;

  const {
    markDone,
    markUndone,
    verificando,
    showGmailModal,
    setShowGmailModal,
    proveedor,
    showRedesModal,
    setShowRedesModal,
    redesData,
    navigateDominio,
    navigateWhatsapp,
    saveError,
    siguiente,
  } = useMarkDone(stepKey);
  const textoSiguiente = siguiente ? `Siguiente: ${siguiente.title.replace(/^Conectar /, '')}` : 'Ver mi resumen';

  return (
    <>
      {showGmailModal && (
        <GmailSuccessModal
          proveedor={proveedor}
          email={email}
          onClose={() => setShowGmailModal(false)}
          onNavigateDominio={navigateDominio}
          textoSiguiente={textoSiguiente}
        />
      )}

      {showRedesModal && (
        <RedesSuccessModal
          pagina={redesData.pagina}
          logo={redesData.logo}
          red={redesData.red}
          instagram={instagram}
          facebook={facebook}
          onClose={() => setShowRedesModal(false)}
          onNavigateWhatsapp={navigateWhatsapp}
          textoSiguiente={textoSiguiente}
        />
      )}

      <div id="acciones-paso" className="mt-10 pt-8 border-t hairline flex flex-wrap items-center justify-between gap-4 scroll-mt-28">
        <div className="text-xs text-ink-500 max-w-md">
          {supportUrl && (
            <>
              <span className="text-ink-700 font-medium">¿Problemas?</span>{' '}
              <a href={supportUrl} target="_blank" rel="noopener noreferrer" className="underline decoration-gold-400 underline-offset-2 hover:text-navy-900">
                Escríbenos por WhatsApp{SUPPORT_WHATSAPP ? ` al ${SUPPORT_WHATSAPP}` : ''}
              </a>{' '}y te ayudamos a configurarlo en vivo.
            </>
          )}
        </div>
        <div className="flex flex-col items-end gap-2">
          {saveError && (
            <span className="inline-flex items-center gap-1.5 text-xs text-warn fade-in">
              <IconAlert size={12} stroke={2.5} /> No se pudo guardar el cambio. Intenta de nuevo.
            </span>
          )}
          <div className="flex gap-2">
            {completed && (
              <Btn kind="outline" onClick={markUndone}>
                Marcar como pendiente
              </Btn>
            )}
            {!completed && (
              <Btn
                kind="gold"
                size="lg"
                onClick={markDone}
                disabled={verificando}
                icon={
                  verificando
                    ? <span className="inline-block w-4 h-4 rounded-full border-2 border-navy-900/30 border-t-navy-900 animate-spin" />
                    : <IconCheck size={16} stroke={2.5} />
                }
              >
                {verificando
                  ? 'Verificando conexión…'
                  : (stepKey === 'gmail' || stepKey === 'redes')
                    ? 'Verificar y completar'
                    : 'Marcar como completado'}
              </Btn>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export default DetailActions;
