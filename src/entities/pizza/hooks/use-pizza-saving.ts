import { useIsMutating } from '@tanstack/react-query';

export const SAVE_PIZZA_MUTATION_KEY = 'savePizza';

interface PizzaSavingState {
  isPizzaSaving: boolean;
}

export function usePizzaSaving(): PizzaSavingState {
  const savingCount = useIsMutating({ mutationKey: [SAVE_PIZZA_MUTATION_KEY] });

  const isPizzaSaving = savingCount > 0;

  return { isPizzaSaving };
}
