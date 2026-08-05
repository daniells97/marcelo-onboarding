import { useMutation } from '@tanstack/react-query';
import { n8nClient } from '../lib/n8nClient';
import type { OnboardingSaveResponse } from '../types/onboarding';

const DEFAULT_LOC = import.meta.env.VITE_DEFAULT_LOCATION_ID as string;

export function useOnboardingSave() {
  const loc = new URLSearchParams(window.location.search).get('loc') ?? DEFAULT_LOC;
  return useMutation({
    mutationFn: async (payload: Record<string, unknown>) => {
      const data = await n8nClient.post<OnboardingSaveResponse>('onboarding-save', { locationId: loc, ...payload });
      if (data && data.ok === false) {
        throw new Error(data.mensaje || 'No se pudieron guardar los cambios. Intenta de nuevo.');
      }
      return data;
    },
  });
}
