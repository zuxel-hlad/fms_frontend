import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useFieldArray, useForm, type UseFormRegister, useWatch } from 'react-hook-form';
import { useTranslations } from 'use-intl';

import { createPizza, updatePizza } from '@/entities/pizza/api/pizza-api';
import { usePizzaResult } from '@/entities/pizza/hooks/use-pizza-result';
import { SAVE_PIZZA_MUTATION_KEY } from '@/entities/pizza/hooks/use-pizza-saving';
import { isPizzaDuplicate } from '@/entities/pizza/lib/is-pizza-duplicate';
import { imgUrlSchema, pizzaSchema } from '@/entities/pizza/model/schema';
import type {
  Pizza,
  PizzaErrorKey,
  PizzaIngredient,
  PizzaIngredientRow,
  PizzaValues,
} from '@/entities/pizza/model/types';
import { useFieldError } from '@/shared/i18n';

const DUPLICATE_ERROR: PizzaErrorKey = 'pizza.duplicate';

const EMPTY_INGREDIENT: PizzaIngredient = { nameUa: '', nameEn: '' };

interface PizzaFormState {
  register: UseFormRegister<PizzaValues>;
  errors: Partial<Record<Exclude<keyof PizzaValues, 'ingredients'>, string>>;
  ingredientRows: PizzaIngredientRow[];
  previewUrl: string;
  isUnchanged: boolean;
  isSaving: boolean;
  addIngredient: () => void;
  removeIngredient: (index: number) => void;
  onSubmit: () => Promise<void>;
}

const getFormValues = (pizza?: Pizza): Partial<PizzaValues> => ({
  imgUrl: pizza?.imgUrl ?? '',
  nameUa: pizza?.nameUa ?? '',
  nameEn: pizza?.nameEn ?? '',
  calories: pizza?.calories,
  price: pizza?.price,
  ingredients: pizza?.ingredients ?? [EMPTY_INGREDIENT],
});

export function usePizzaForm(pizza: Pizza | undefined, onFinish: () => void): PizzaFormState {
  const t = useTranslations();
  const { getFieldError } = useFieldError();
  const { finishWithSuccess, handleRequestError } = usePizzaResult(onFinish);
  const { register, handleSubmit, formState, control, setError } = useForm<PizzaValues>({
    resolver: zodResolver(pizzaSchema),
    defaultValues: getFormValues(pizza),
  });
  const {
    fields,
    append,
    remove: removeIngredient,
  } = useFieldArray<PizzaValues, 'ingredients'>({ control, name: 'ingredients' });
  const imgUrl = useWatch<PizzaValues, 'imgUrl'>({ control, name: 'imgUrl' });

  const successKey = pizza ? 'common.changesSaved' : 'pizza.created';

  const savePizza = (values: PizzaValues): Promise<Pizza> =>
    pizza ? updatePizza(pizza.id, values) : createPizza(values);

  const handleSaveError = async (error: Error): Promise<void> => {
    if (isPizzaDuplicate(error)) {
      setError('nameUa', { message: DUPLICATE_ERROR }, { shouldFocus: true });
    } else {
      await handleRequestError(error);
    }
  };

  const { isPending: isSaving, mutate } = useMutation<Pizza, Error, PizzaValues>({
    mutationKey: [SAVE_PIZZA_MUTATION_KEY],
    mutationFn: savePizza,
    onSuccess: () => finishWithSuccess(t(successKey)),
    onError: handleSaveError,
  });

  const errors: PizzaFormState['errors'] = {
    imgUrl: getFieldError(formState.errors.imgUrl?.message),
    nameUa: getFieldError(formState.errors.nameUa?.message),
    nameEn: getFieldError(formState.errors.nameEn?.message),
    calories: getFieldError(formState.errors.calories?.message),
    price: getFieldError(formState.errors.price?.message),
  };

  const ingredientRows = fields.map(({ id: key }, index) => ({
    key,
    nameUaError: getFieldError(formState.errors.ingredients?.[index]?.nameUa?.message),
    nameEnError: getFieldError(formState.errors.ingredients?.[index]?.nameEn?.message),
  }));

  const previewUrl = imgUrlSchema.safeParse(imgUrl).data ?? '';

  const isUnchanged = !formState.isDirty;

  const addIngredient = (): void => append(EMPTY_INGREDIENT);

  const onSubmit = handleSubmit((values) => mutate(values));

  return {
    register,
    errors,
    ingredientRows,
    previewUrl,
    isUnchanged,
    isSaving,
    addIngredient,
    removeIngredient,
    onSubmit,
  };
}
