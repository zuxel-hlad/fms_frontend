import type { z } from 'zod';

import type { loginSchema, registerSchema } from '@/entities/auth/model/schema';

export enum Role {
  ADMIN = 'ADMIN',
  CLIENT = 'CLIENT',
}

export enum PasswordStrengthLevel {
  EMPTY,
  WEAK,
  FAIR,
  GOOD,
  STRONG,
}

export interface AuthUser {
  id: number;
  email: string;
  role: Role;
}

export type LoginErrorKey = 'form.emailRequired' | 'form.emailInvalid' | 'auth.passwordRequired' | 'form.minLength';

export type RegisterErrorKey =
  | LoginErrorKey
  | 'form.firstNameRequired'
  | 'form.lastNameRequired'
  | 'form.phoneRequired'
  | 'form.phoneInvalid'
  | 'auth.emailTaken';

export type LoginValues = z.infer<typeof loginSchema>;

export type RegisterValues = z.infer<typeof registerSchema>;
