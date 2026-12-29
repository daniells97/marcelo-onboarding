import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { useOnboardingStore } from '../store/onboardingStore';
import { useToast } from '../components/ui/Toast';
import { api } from '../lib/api';
import { getLocationId, portalPath } from '../lib/location';
import type { StepKey, VerifyCalendarioResponse, VerifyRedesResponse } from '../types/onboarding';

// La API usa "gmail" para el validador de correo/calendario (validador_correo).
type Validador = 'gmail' | 'whatsapp' | 'redes' | 'dominio';

export function useMarkDone(stepKey: StepKey) {
  const { steps, setStep } = useOnboardingStore();
  const toast = useToast();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const loc = getLocationId() ?? '';

  const [verificando, setVerificando] = useState(false);
  const [showGmailModal, setShowGmailModal] = useState(false);
  const [proveedor, setProveedor] = useState('Google Meet');
  const [showRedesModal, setShowRedesModal] = useState(false);
  const [redesData, setRedesData] = useState({ pagina: '', logo: '', red: '' });
  const [saveError, setSaveError] = useState(false);

  const status = steps[stepKey];

  const sendValidador = async (valor: 'si' | 'no'): Promise<boolean> => {
    if (stepKey === 'form') return true;
    setSaveError(false);
    try {
      await api.save({ locationId: loc, validador_paso: stepKey as Validador, validador_valor: valor });
      void qc.invalidateQueries({ queryKey: ['onboarding-load', loc] });
      return true;
    } catch (e) {
      setSaveError(true);
      toast({ kind: 'warn', title: 'No pudimos guardar el estado', desc: (e as Error).message });
      return false;
    }
  };

  const markUndone = async () => {
    if (verificando) return;
    setVerificando(true);
    try {
      if (!(await sendValidador('no'))) return;
      setStep(stepKey, false);
      toast({ title: 'Paso marcado como pendiente' });
    } finally { setVerificando(false); }
  };

  const markDone = async () => {
    if (verificando) return; // evita doble clic (antes disparaba dos verificaciones)
    setVerificando(true);
    try {
      if (stepKey === 'gmail') {
        const data = await api.process<VerifyCalendarioResponse>({ trigger: 'verificar_calendario', locationId: loc });
        if (data.status !== 'ok') {
          toast({ kind: 'warn', title: 'Aún no detectamos tu videollamada', desc: data.mensaje || 'Conecta Google Meet, Zoom o Teams en tu CRM y vuelve a verificar.' });
          return;
        }
        if (!(await sendValidador('si'))) return;
        setProveedor(data.proveedor || 'Google Meet');
        setStep(stepKey, true);
        setShowGmailModal(true);
        return;
      }

      if (stepKey === 'redes') {
        const data = await api.process<VerifyRedesResponse>({ trigger: 'verificar_redes', locationId: loc });
        if (data.status !== 'ok') {
          toast({ kind: 'warn', title: 'Aún no detectamos tu página', desc: data.mensaje || 'Conecta Facebook/Instagram en tu CRM y vuelve a verificar.' });
          return;
        }
        if (!(await sendValidador('si'))) return;
        setStep(stepKey, true);
        setRedesData({ pagina: data.pagina ?? '', logo: data.logo ?? '', red: data.red ?? 'Facebook' });
        setShowRedesModal(true);
        return;
      }

      if (!(await sendValidador('si'))) return;
      setStep(stepKey, true);
      toast({ kind: 'ok', title: 'Paso marcado como completado' });
      setTimeout(() => navigate(portalPath(loc)), 900);
    } catch (e) {
      toast({ kind: 'warn', title: 'No pudimos verificar la conexión', desc: (e as Error).message });
    } finally {
      setVerificando(false);
    }
  };

  const navigateDominio = () => { setShowGmailModal(false); navigate(portalPath(loc, 'dominio')); };
  const navigateWhatsapp = () => { setShowRedesModal(false); navigate(portalPath(loc, 'whatsapp')); };

  return {
    status, markDone, markUndone, verificando,
    showGmailModal, setShowGmailModal, proveedor,
    showRedesModal, setShowRedesModal, redesData,
    navigateDominio, navigateWhatsapp, saveError,
  };
}
