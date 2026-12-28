import { z } from 'zod';

import { type OrderErrorKey, PaymentType, PizzaCrust } from '@/entities/order/model/types';
import { personalDataSchema } from '@/entities/user/@x/order';

const countError = { error: (): OrderErrorKey => 'form.positiveInteger' };

const toCheckedList = (checked: string[] | string | false): string[] => [checked || []].flat();

const orderedPizzaSchema = z.object({
  pizzaId: z.number().positive({ error: (): OrderErrorKey => 'order.pizzaRequired' }),
  count: z.int32(countError).positive(countError),
  extraIngredientsIds: z.custom<string[]>().transform(toCheckedList),
  crust: z.enum(PizzaCrust),
});

export const orderSchema = z.object({
  userId: z.number().optional(),
  username: z
    .string()
    .trim()
    .min(1, { error: (): OrderErrorKey => 'form.firstNameRequired' }),
  primaryPhone: personalDataSchema.shape.phone,
  paymentType: z.enum(PaymentType),
  comment: z.string().trim(),
  pizzas: z.array(orderedPizzaSchema).min(1),
});
