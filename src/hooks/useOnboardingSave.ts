import { useMutation } from '@tanstack/react-query';
import { api } from '../lib/api';
import { getLocationId } from '../lib/location';
import type { OnboardingSaveResponse } from '../types/onboarding';

export function useOnboardingSave() {
  return useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      api.save<OnboardingSaveResponse>({ locationId: getLocationId(), ...payload }),
  });
}
