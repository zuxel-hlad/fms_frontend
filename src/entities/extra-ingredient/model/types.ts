import type { z } from 'zod';

import type { extraIngredientSchema } from '@/entities/extra-ingredient/model/schema';

export type ExtraIngredientValues = z.infer<typeof extraIngredientSchema>;

export interface ExtraIngredient extends ExtraIngredientValues {
  id: number;
}

export type ExtraIngredientErrorKey =
  | 'form.nameUaRequired'
  | 'form.nameEnRequired'
  | 'form.positiveInteger'
  | 'form.nonNegativeInteger'
  | 'extraIngredient.duplicate';
