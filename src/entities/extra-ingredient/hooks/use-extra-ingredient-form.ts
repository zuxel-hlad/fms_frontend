import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm, type UseFormRegister } from 'react-hook-form';
import { useTranslations } from 'use-intl';

import { createExtraIngredient, updateExtraIngredient } from '@/entities/extra-ingredient/api/extra-ingredient-api';
import { useExtraIngredientResult } from '@/entities/extra-ingredient/hooks/use-extra-ingredient-result';
import { SAVE_EXTRA_INGREDIENT_MUTATION_KEY } from '@/entities/extra-ingredient/hooks/use-extra-ingredient-saving';
import { isExtraIngredientDuplicate } from '@/entities/extra-ingredient/lib/extra-ingredient-errors';
import { saveToList } from '@/entities/extra-ingredient/lib/extra-ingredient-list';
import { extraIngredientSchema } from '@/entities/extra-ingredient/model/schema';
import type {
  ExtraIngredient,
  ExtraIngredientErrorKey,
  ExtraIngredientValues,
} from '@/entities/extra-ingredient/model/types';
import { useFieldError } from '@/shared/i18n';

const DUPLICATE_ERROR: ExtraIngredientErrorKey = 'extraIngredient.duplicate';

interface ExtraIngredientFormState {
  register: UseFormRegister<ExtraIngredientValues>;
  errors: Partial<Record<keyof ExtraIngredientValues, string>>;
  isUnchanged: boolean;
  isSaving: boolean;
  onSubmit: () => Promise<void>;
}

const getFormValues = (extraIngredient?: ExtraIngredient): Partial<ExtraIngredientValues> => ({
  nameUa: extraIngredient?.nameUa ?? '',
  nameEn: extraIngredient?.nameEn ?? '',
  calories: extraIngredient?.calories,
  price: extraIngredient?.price,
});

export function useExtraIngredientForm(
  extraIngredient: ExtraIngredient | undefined,
  onFinish: () => void,
): ExtraIngredientFormState {
  const t = useTranslations();
  const { getFieldError } = useFieldError();
  const { finishWithSuccess, handleRequestError } = useExtraIngredientResult(onFinish);
  const { register, handleSubmit, formState, setError } = useForm<ExtraIngredientValues>({
    resolver: zodResolver(extraIngredientSchema),
    defaultValues: getFormValues(extraIngredient),
  });

  const successKey = extraIngredient ? 'common.changesSaved' : 'extraIngredient.created';

  const saveExtraIngredient = (values: ExtraIngredientValues): Promise<ExtraIngredient> =>
    extraIngredient ? updateExtraIngredient(extraIngredient.id, values) : createExtraIngredient(values);

  const handleSaveError = async (error: Error): Promise<void> => {
    if (isExtraIngredientDuplicate(error)) {
      setError('nameUa', { message: DUPLICATE_ERROR }, { shouldFocus: true });
    } else {
      await handleRequestError(error, extraIngredient?.id);
    }
  };

  const { isPending: isSaving, mutate } = useMutation<ExtraIngredient, Error, ExtraIngredientValues>({
    mutationKey: [SAVE_EXTRA_INGREDIENT_MUTATION_KEY],
    mutationFn: saveExtraIngredient,
    onSuccess: (saved) => finishWithSuccess(t(successKey), (extraIngredients) => saveToList(extraIngredients, saved)),
    onError: handleSaveError,
  });

  const errors: ExtraIngredientFormState['errors'] = {
    nameUa: getFieldError(formState.errors.nameUa?.message),
    nameEn: getFieldError(formState.errors.nameEn?.message),
    calories: getFieldError(formState.errors.calories?.message),
    price: getFieldError(formState.errors.price?.message),
  };

  const isUnchanged = !formState.isDirty;

  const onSubmit = handleSubmit((values) => mutate(values));

  return { register, errors, isUnchanged, isSaving, onSubmit };
}
