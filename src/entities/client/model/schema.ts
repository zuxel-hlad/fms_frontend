import { z } from 'zod';

import { registerSchema } from '@/entities/auth/@x/client';
import type { ClientErrorKey } from '@/entities/client/model/types';
import { personalDataSchema } from '@/entities/user/@x/client';
import { PHONE_SEPARATORS } from '@/shared/config';

const bonusesError = { error: (): ClientErrorKey => 'form.nonNegativeInteger' };

const { email, phone: requiredPhone } = personalDataSchema.shape;

const isPhoneAllowed = (phone: string): boolean => !phone || requiredPhone.safeParse(phone).success;

export const clientSchema = z.object({
  username: z
    .string()
    .trim()
    .min(1, { error: (): ClientErrorKey => 'form.firstNameRequired' }),
  email,
  phone: z
    .string()
    .overwrite((phone) => phone.replace(PHONE_SEPARATORS, ''))
    .refine(isPhoneAllowed, { error: (): ClientErrorKey => 'form.phoneInvalid' }),
  bonuses: z.int32(bonusesError),
});

export const newClientSchema = clientSchema.extend({ password: registerSchema.shape.password });

export const getEditedClientSchema = (savedBonuses: number): typeof newClientSchema =>
  newClientSchema.extend({
    bonuses: clientSchema.shape.bonuses.refine((bonuses) => bonuses >= 0 || bonuses === savedBonuses, bonusesError),
    password: z.string(),
  });
