import { z } from 'zod';

import type { PersonalDataErrorKey } from '@/entities/user/model/types';
import { PHONE_SEPARATORS } from '@/shared/config';

const INTERNATIONAL_PHONE = /^\+\d{8,15}$/;

const requiredName = (errorKey: PersonalDataErrorKey): z.ZodString =>
  z
    .string()
    .trim()
    .min(1, { error: (): PersonalDataErrorKey => errorKey });

export const personalDataSchema = z.object({
  email: z
    .email({
      error: (issue): PersonalDataErrorKey => (issue.input === '' ? 'form.emailRequired' : 'form.emailInvalid'),
    })
    .toLowerCase(),
  firstName: requiredName('form.firstNameRequired'),
  lastName: requiredName('form.lastNameRequired'),
  phone: z
    .string()
    .overwrite((phone) => phone.replace(PHONE_SEPARATORS, ''))
    .regex(INTERNATIONAL_PHONE, {
      error: (issue): PersonalDataErrorKey => (issue.input === '' ? 'form.phoneRequired' : 'form.phoneInvalid'),
    }),
});
