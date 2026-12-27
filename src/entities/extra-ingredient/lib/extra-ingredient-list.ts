import type { ExtraIngredient } from '@/entities/extra-ingredient/model/types';

export const saveToList = (extraIngredients: ExtraIngredient[], saved: ExtraIngredient): ExtraIngredient[] => {
  const isListed = extraIngredients.some(({ id }) => id === saved.id);

  if (!isListed) return [...extraIngredients, saved];

  return extraIngredients.map((extraIngredient) => (extraIngredient.id === saved.id ? saved : extraIngredient));
};

export const removeFromList = (extraIngredients: ExtraIngredient[], removedId?: number): ExtraIngredient[] =>
  extraIngredients.filter(({ id }) => id !== removedId);
