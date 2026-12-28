import type { z } from 'zod';

import type {
  changePasswordSchema,
  loginSchema,
  newPasswordSchema,
  registerSchema,
  resetCodeSchema,
  resetEmailSchema,
} from '@/entities/auth/model/schema';

export enum PasswordStrengthLevel {
  EMPTY,
  WEAK,
  FAIR,
  GOOD,
  STRONG,
}

export enum ResetStep {
  EMAIL = 1,
  CODE,
  PASSWORD,
}

export type LoginErrorKey = 'form.emailRequired' | 'form.emailInvalid' | 'auth.passwordRequired' | 'form.minLength';

export type LoginValues = z.infer<typeof loginSchema>;

export type RegisterValues = z.infer<typeof registerSchema>;

export type ResetErrorKey = LoginErrorKey | 'auth.passwordMismatch';

export type ChangePasswordErrorKey = ResetErrorKey | 'auth.passwordSame' | 'auth.wrongCurrentPassword';

export type ChangePasswordValues = z.infer<typeof changePasswordSchema>;

export type ResetEmailValues = z.infer<typeof resetEmailSchema>;

export type ResetCodeValues = z.infer<typeof resetCodeSchema>;

export type NewPasswordValues = z.infer<typeof newPasswordSchema>;

export interface ResetPasswordValues {
  email: string;
  code: string;
  password: string;
}
