import { z } from 'zod';

import type { ExtraIngredientErrorKey } from '@/entities/extra-ingredient/model/types';

const requiredName = (errorKey: ExtraIngredientErrorKey): z.ZodString =>
  z
    .string()
    .trim()
    .min(1, { error: (): ExtraIngredientErrorKey => errorKey });

const caloriesError = { error: (): ExtraIngredientErrorKey => 'form.nonNegativeInteger' };

const priceError = { error: (): ExtraIngredientErrorKey => 'form.positiveInteger' };

export const extraIngredientSchema = z.object({
  nameUa: requiredName('form.nameUaRequired'),
  nameEn: requiredName('form.nameEnRequired'),
  calories: z.int32(caloriesError).nonnegative(caloriesError),
  price: z.int32(priceError).positive(priceError),
});
