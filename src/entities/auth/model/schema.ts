import { z } from 'zod';

import type { LoginErrorKey, RegisterErrorKey } from '@/entities/auth/model/types';

export const PASSWORD_MIN_LENGTH = 8;

const PHONE_SEPARATORS = /[\s()-]/g;

const INTERNATIONAL_PHONE = /^\+\d{8,15}$/;

export const loginSchema = z.object({
  email: z.email({
    error: (issue): LoginErrorKey => (issue.input === '' ? 'form.emailRequired' : 'form.emailInvalid'),
  }),
  password: z.string().min(PASSWORD_MIN_LENGTH, {
    error: (issue): LoginErrorKey => (issue.input === '' ? 'auth.passwordRequired' : 'form.minLength'),
  }),
});

const requiredName = (errorKey: RegisterErrorKey): z.ZodString =>
  z
    .string()
    .trim()
    .min(1, { error: (): RegisterErrorKey => errorKey });

export const registerSchema = loginSchema.extend({
  firstName: requiredName('form.firstNameRequired'),
  lastName: requiredName('form.lastNameRequired'),
  phone: z
    .string()
    .overwrite((phone) => phone.replace(PHONE_SEPARATORS, ''))
    .regex(INTERNATIONAL_PHONE, {
      error: (issue): RegisterErrorKey => (issue.input === '' ? 'form.phoneRequired' : 'form.phoneInvalid'),
    }),
});
