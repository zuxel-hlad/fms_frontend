import { useMutation } from '@tanstack/react-query';
import { useTranslations } from 'use-intl';

import { deleteExtraIngredient } from '@/entities/extra-ingredient/api/extra-ingredient-api';
import { useExtraIngredientResult } from '@/entities/extra-ingredient/hooks/use-extra-ingredient-result';
import { removeFromList } from '@/entities/extra-ingredient/lib/extra-ingredient-list';

interface DeleteExtraIngredientState {
  isDeleting: boolean;
  deleteById: (id: number) => void;
}

export function useDeleteExtraIngredient(onFinish: () => void): DeleteExtraIngredientState {
  const t = useTranslations<'extraIngredient'>('extraIngredient');
  const { finishWithSuccess, handleRequestError } = useExtraIngredientResult(onFinish);

  const { isPending: isDeleting, mutate: deleteById } = useMutation<void, Error, number>({
    mutationFn: deleteExtraIngredient,
    onSuccess: (_, id) => finishWithSuccess(t('deleted'), (extraIngredients) => removeFromList(extraIngredients, id)),
    onError: (error, id) => handleRequestError(error, id),
  });

  return { isDeleting, deleteById };
}
