import { useIsMutating } from '@tanstack/react-query';

export const SAVE_ADMIN_MUTATION_KEY = 'saveAdmin';

interface AdminSavingState {
  isAdminSaving: boolean;
}

export function useAdminSaving(): AdminSavingState {
  const savingCount = useIsMutating({ mutationKey: [SAVE_ADMIN_MUTATION_KEY] });

  const isAdminSaving = savingCount > 0;

  return { isAdminSaving };
}
