import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useOnboardingStore } from '../store/onboardingStore';
import { useToast } from '../components/ui/Toast';
import { n8nClient } from '../lib/n8nClient';
import type { StepKey, OnboardingSaveResponse } from '../types/onboarding';

const BASE_URL = import.meta.env.VITE_N8N_BASE_URL as string;
const DEFAULT_LOC = import.meta.env.VITE_DEFAULT_LOCATION_ID as string;

/** Devuelve '' si el valor es una expresión n8n sin resolver (ej. "={{ $json.pagina }}"). */
function resolveN8nField(value: string | undefined): string {
  if (!value) return '';
  if (value.startsWith('=') || value.includes('$json') || value.includes('{{')) return '';
  return value;
}

export function useMarkDone(stepKey: StepKey) {
  const { steps, setStep, form } = useOnboardingStore();
  const toast = useToast();
  const navigate = useNavigate();
  const { locationId } = useParams<{ locationId: string }>();

  const loc = new URLSearchParams(window.location.search).get('loc') ?? DEFAULT_LOC;

  const [verificando, setVerificando] = useState(false);
  const [showGmailModal, setShowGmailModal] = useState(false);
  const [proveedor, setProveedor] = useState('Google Meet');
  const [showRedesModal, setShowRedesModal] = useState(false);
  const [redesData, setRedesData] = useState({ pagina: '', logo: '', red: '' });
  const [saveError, setSaveError] = useState(false);

  const status = steps[stepKey];

  const sendValidador = async (valor: string): Promise<boolean> => {
    setSaveError(false);
    try {
      const data = await n8nClient.post<OnboardingSaveResponse>('onboarding-save', {
        locationId: loc,
        validador_paso: stepKey,
        validador_valor: valor,
      });
      if (data && data.ok === false) {
        setSaveError(true);
        return false;
      }
      return true;
    } catch (e) {
      console.error('Error guardando validador:', e);
      setSaveError(true);
      return false;
    }
  };

  const markUndone = async () => {
    const ok = await sendValidador('no');
    if (!ok) return;
    setStep(stepKey, false);
    toast({ title: 'Paso marcado como pendiente' });
  };

  const markDone = async () => {
    if (stepKey === 'gmail') {
      setVerificando(true);
      try {
        const res = await fetch(`${BASE_URL}/onboarding-process`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            trigger: 'verificar_calendario',
            locationId: loc,
            nombre_empresa: form.empresa,
            email: form.email,
            telefono: form.telefono,
          }),
        });
        const text = await res.text();
        const cleanText = text.trim().replace(/^=/, '');
        console.log('RESPUESTA RAW:', cleanText);
        let data: { status: string; proveedor?: string };
        try {
          data = JSON.parse(cleanText);
        } catch {
          console.error('Error parseando:', text);
          toast({ title: 'Error al procesar la respuesta del servidor.' });
          return;
        }
        if (data.status === 'ok') {
          setProveedor(data.proveedor || 'Google Meet');
          const ok = await sendValidador('si');
          if (!ok) return;
          setStep(stepKey, true);
          setShowGmailModal(true);
        } else {
          toast({ title: 'No se detectó ningún proveedor conectado. Verifica la integración en tu CRM.' });
        }
      } catch (e) {
        console.error('Error fetch:', e);
        toast({ title: 'Error al verificar la conexión.' });
      } finally {
        setVerificando(false);
      }
      return;
    }

    if (stepKey === 'redes') {
      setVerificando(true);
      try {
        const res = await fetch(`${BASE_URL}/onboarding-process`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            trigger: 'verificar_redes',
            locationId: loc,
            nombre_empresa: form.empresa,
            sector: form.rubro,
            producto: form.producto,
            publico: form.publico,
            problema: form.problema,
            resultado: form.resultado,
            diferenciador: form.diferenciador,
            objecion: form.objecion,
            cta: form.cta,
            tono: form.tono,
            color_primario: form.primary,
            color_secundario: form.secondary,
            logo: form.logoName,
            telefono: form.telefono,
            email: form.email,
            sitio_web: form.web,
            instagram: form.instagram,
            facebook: form.facebook,
            whatsapp: form.whats,
          }),
        });
        const text = await res.text();
        const cleanText = text.trim().replace(/^=/, '');
        console.log('REDES RAW:', cleanText);
        let data: { status: string; red?: string; pagina?: string; logo?: string };
        try {
          data = JSON.parse(cleanText);
        } catch {
          console.error('Error parseando redes:', text);
          toast({ title: 'Error al procesar la respuesta del servidor.' });
          return;
        }
        if (data.status === 'ok') {
          const ok = await sendValidador('si');
          if (!ok) return;
          setStep(stepKey, true);
          setRedesData({
            pagina: resolveN8nField(data.pagina),
            logo:   resolveN8nField(data.logo),
            red:    resolveN8nField(data.red),
          });
          setShowRedesModal(true);
        } else {
          toast({ title: 'No se detectaron redes conectadas. Verifica la integración en tu CRM.' });
        }
      } catch (e) {
        console.error('Error fetch redes:', e);
        toast({ title: 'Error al verificar la conexión.' });
      } finally {
        setVerificando(false);
      }
      return;
    }

    const ok = await sendValidador('si');
    if (!ok) return;
    setStep(stepKey, true);
    toast({ kind: 'ok', title: 'Paso marcado como completado' });
    setTimeout(() => navigate(`/${locationId ?? 'loc_HRZ2042'}`), 900);
  };

  const navigateDominio = () => {
    setShowGmailModal(false);
    navigate(`/${locationId ?? 'loc_HRZ2042'}/dominio`);
  };

  const navigateWhatsapp = () => {
    setShowRedesModal(false);
    navigate(`/${locationId ?? 'loc_HRZ2042'}/whatsapp`);
  };

  return {
    status,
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
  };
}
