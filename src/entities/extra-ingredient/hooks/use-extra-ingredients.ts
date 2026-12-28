import { useQuery } from '@tanstack/react-query';

import { getExtraIngredients } from '@/entities/extra-ingredient/api/extra-ingredient-api';
import type { ExtraIngredient } from '@/entities/extra-ingredient/model/types';

export const EXTRA_INGREDIENTS_QUERY_KEY = 'extraIngredients';

interface ExtraIngredientsState {
  extraIngredients: ExtraIngredient[] | undefined;
  isExtraIngredientsFailed: boolean;
  isExtraIngredientsChecked: boolean;
  extraIngredientsQueryKey: string;
  reloadExtraIngredients: () => void;
}

export function useExtraIngredients(): ExtraIngredientsState {
  const {
    data: extraIngredients,
    isLoadingError: isExtraIngredientsFailed,
    isFetchedAfterMount: isExtraIngredientsChecked,
    refetch,
  } = useQuery<ExtraIngredient[]>({
    queryKey: [EXTRA_INGREDIENTS_QUERY_KEY],
    queryFn: getExtraIngredients,
  });

  const extraIngredientsQueryKey = EXTRA_INGREDIENTS_QUERY_KEY;

  const reloadExtraIngredients = (): void => void refetch();

  return {
    extraIngredients,
    isExtraIngredientsFailed,
    isExtraIngredientsChecked,
    extraIngredientsQueryKey,
    reloadExtraIngredients,
  };
}
