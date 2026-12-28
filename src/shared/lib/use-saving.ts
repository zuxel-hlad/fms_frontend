import { useIsMutating } from '@tanstack/react-query';

interface SavingState {
  isSaving: boolean;
}

export function useSaving(mutationKey: string): SavingState {
  const savingCount = useIsMutating({ mutationKey: [mutationKey] });

  const isSaving = savingCount > 0;

  return { isSaving };
}
