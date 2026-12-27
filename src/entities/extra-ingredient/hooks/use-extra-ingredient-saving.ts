import { useIsMutating } from '@tanstack/react-query';

export const SAVE_EXTRA_INGREDIENT_MUTATION_KEY = 'saveExtraIngredient';

interface ExtraIngredientSavingState {
  isExtraIngredientSaving: boolean;
}

export function useExtraIngredientSaving(): ExtraIngredientSavingState {
  const savingCount = useIsMutating({ mutationKey: [SAVE_EXTRA_INGREDIENT_MUTATION_KEY] });

  const isExtraIngredientSaving = savingCount > 0;

  return { isExtraIngredientSaving };
}
