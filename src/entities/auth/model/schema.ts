import { z } from 'zod';

import type { ChangePasswordErrorKey, LoginErrorKey, ResetErrorKey } from '@/entities/auth/model/types';
import { personalDataSchema } from '@/entities/user/@x/auth';

export const PASSWORD_MIN_LENGTH = 8;

export const RESET_CODE_LENGTH = 6;

export const loginSchema = z.object({
  email: personalDataSchema.shape.email,
  password: z.string().min(PASSWORD_MIN_LENGTH, {
    error: (issue): LoginErrorKey => (issue.input === '' ? 'auth.passwordRequired' : 'form.minLength'),
  }),
});

export const registerSchema = personalDataSchema.extend({ password: loginSchema.shape.password });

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

export const changePasswordSchema = z
  .object({
    oldPassword: loginSchema.shape.password,
    newPassword: loginSchema.shape.password,
    confirmPassword: z.string(),
  })
  .refine(({ oldPassword, newPassword }) => oldPassword !== newPassword, {
    path: ['newPassword'],
    error: (): ChangePasswordErrorKey => 'auth.passwordSame',
  })
  .refine(({ newPassword, confirmPassword }) => newPassword === confirmPassword, {
    path: ['confirmPassword'],
    error: (): ChangePasswordErrorKey => 'auth.passwordMismatch',
  });
