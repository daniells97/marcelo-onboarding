import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api, ApiError } from '../lib/api';
import { getLocationId } from '../lib/location';
import { useOnboardingStore } from '../store/onboardingStore';
import type { OnboardingLoadResponse, AccountBlockedEstado } from '../types/onboarding';

export interface AccountBlockedInfo {
  estado: AccountBlockedEstado;
  mensaje: string;
}

const yes = (v?: string) => v === 'si';

export function useOnboardingLoad() {
  const loc = getLocationId();
  const { setForm, setStep, patch } = useOnboardingStore();

  const query = useQuery({
    queryKey: ['onboarding-load', loc],
    queryFn: () => api.load<OnboardingLoadResponse>(loc!),
    enabled: Boolean(loc),
    staleTime: 60_000,
    // Reintentar solo errores de red, no "cuenta pausada / no autorizada".
    retry: (n, e) => n < 2 && e instanceof ApiError && e.status === 0,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    const data = query.data;
    if (!data || data.ok === false) return;
    setForm({
      empresa: data.nombre_empresa ?? '',
      rubro: data.sector ?? '',
      producto: data.producto ?? '',
      publico: data.publico ?? '',
      tono: data.tono ?? '',
      primary: data.color_primario || '#0F1A2E',
      secondary: data.color_secundario || '#D4A14A',
      logoName: data.logo ?? '',
      instagram: data.instagram ?? '',
      whats: data.whatsapp ?? '',
      facebook: data.facebook ?? '',
      meet: data.meet ?? '',
      telefono: data.telefono ?? '',
      email: data.onboarding_email ?? '',
      web: data.sitio_web ?? '',
      problema: data.problema ?? '',
      resultado: data.resultado ?? '',
      diferenciador: data.diferenciador ?? '',
      objecion: data.objecion ?? '',
      cta: data.cta ?? '',
      cal_nombre: data.cal_nombre ?? '',
      cal_duracion: data.cal_duracion || '30',
      cal_reunion: data.cal_reunion || 'googlemeet',
      cal_max_dia: data.cal_max_dia || '0',
      cal_gestion: data.cal_gestion || 'si',
      cal_omitir: data.cal_omitir === true || data.cal_omitir === 'true',
    });
    // El formulario ahora se marca completo desde el servidor (antes solo en este navegador).
    setStep('form', data.completed === true || data.formulario_completo === true);
    setStep('gmail', yes(data.validador_correo));
    setStep('whatsapp', yes(data.validador_whatsapp));
    setStep('redes', yes(data.validador_redes));
    if (data.validador_dominio) setStep('dominio', yes(data.validador_dominio));
    patch({
      locationId: loc ?? '',
      contactName: data.nombre_contacto?.trim() ?? '',
      businessName: data.nombre_empresa ?? '',
      loadedAt: new Date(),
    });
  }, [query.data, loc, setForm, setStep, patch]);

  const err = query.error;
  const blocked: AccountBlockedInfo | null = !loc
    ? { estado: 'cuenta_no_encontrada', mensaje: 'Este enlace está incompleto. Ábrelo desde el botón de tu cuenta de Marcelo CRM.' }
    : err instanceof ApiError && err.body && typeof err.body === 'object' && 'estado' in err.body
      ? { estado: (err.body as { estado: AccountBlockedEstado }).estado, mensaje: err.message }
      : err
        ? { estado: 'error_desconocido', mensaje: err instanceof Error ? err.message : 'Hubo un problema de conexión. Intenta de nuevo en unos minutos.' }
        : null;

  return { ...query, loc, blocked };
}
