import { useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'use-intl';

import { EXTRA_INGREDIENTS_QUERY_KEY } from '@/entities/extra-ingredient/hooks/use-extra-ingredients';
import { isExtraIngredientMissing } from '@/entities/extra-ingredient/lib/extra-ingredient-errors';
import { removeFromList } from '@/entities/extra-ingredient/lib/extra-ingredient-list';
import type { ExtraIngredient } from '@/entities/extra-ingredient/model/types';
import { getRefreshToken } from '@/shared/api';
import { showErrorToast, showSuccessToast } from '@/shared/kit';

type ListChange = (extraIngredients: ExtraIngredient[]) => ExtraIngredient[];

interface ExtraIngredientResultState {
  finishWithSuccess: (message: string, changeList: ListChange) => Promise<void>;
  handleRequestError: (error: Error, extraIngredientId?: number) => Promise<void>;
}

export function useExtraIngredientResult(onFinish: () => void): ExtraIngredientResultState {
  const t = useTranslations();
  const queryClient = useQueryClient();

  const updateCachedList = async (changeList: ListChange): Promise<void> => {
    await queryClient.cancelQueries({ queryKey: [EXTRA_INGREDIENTS_QUERY_KEY] });
    queryClient.setQueryData<ExtraIngredient[]>(
      [EXTRA_INGREDIENTS_QUERY_KEY],
      (extraIngredients) => extraIngredients && changeList(extraIngredients),
    );
    void queryClient.invalidateQueries({ queryKey: [EXTRA_INGREDIENTS_QUERY_KEY] });
  };

  const finishWithSuccess = async (message: string, changeList: ListChange): Promise<void> => {
    await updateCachedList(changeList);
    showSuccessToast(message);
    onFinish();
  };

  const finishWithMissing = async (extraIngredientId?: number): Promise<void> => {
    await updateCachedList((extraIngredients) => removeFromList(extraIngredients, extraIngredientId));
    showErrorToast(t('extraIngredient.missing'));
    onFinish();
  };

  const handleRequestError = async (error: Error, extraIngredientId?: number): Promise<void> => {
    const isSessionActive = Boolean(getRefreshToken());

    if (isExtraIngredientMissing(error)) {
      await finishWithMissing(extraIngredientId);
    } else if (isSessionActive) {
      showErrorToast(t('common.unknownError'));
    }
  };

  return { finishWithSuccess, handleRequestError };
}
