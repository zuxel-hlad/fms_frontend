import { z } from 'zod';

import type { LoginErrorKey, RegisterErrorKey, ResetErrorKey } from '@/entities/auth/model/types';

export const PASSWORD_MIN_LENGTH = 8;

export const RESET_CODE_LENGTH = 6;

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

export const resetEmailSchema = loginSchema.pick({ email: true });

export const resetCodeSchema = z.object({
  code: z.string().regex(new RegExp(`^\\d{${RESET_CODE_LENGTH}}$`)),
});

export const newPasswordSchema = z
  .object({ password: loginSchema.shape.password, confirmPassword: z.string() })
  .refine(({ password, confirmPassword }) => password === confirmPassword, {
    path: ['confirmPassword'],
    error: (): ResetErrorKey => 'auth.passwordMismatch',
  });
