import { z } from 'zod';

import { extraIngredientSchema } from '@/entities/extra-ingredient/@x/pizza';
import type { PizzaErrorKey } from '@/entities/pizza/model/types';

const httpUrlSchema = z.url({ protocol: /^https?$/ });

const isImgUrlAllowed = (imgUrl: string): boolean => !imgUrl || httpUrlSchema.safeParse(imgUrl).success;

export const imgUrlSchema = z
  .string()
  .trim()
  .refine(isImgUrlAllowed, { error: (): PizzaErrorKey => 'pizza.imgUrlInvalid' });

const pizzaIngredientSchema = extraIngredientSchema
  .pick({ nameUa: true, nameEn: true })
  .extend({ id: z.number().optional() });

export const pizzaSchema = extraIngredientSchema.extend({
  imgUrl: imgUrlSchema,
  ingredients: z.array(pizzaIngredientSchema),
});
