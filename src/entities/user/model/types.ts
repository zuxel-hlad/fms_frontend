import type { z } from 'zod';

import type { personalDataSchema } from '@/entities/user/model/schema';

export enum Role {
  ADMIN = 'ADMIN',
  CLIENT = 'CLIENT',
}

export interface AuthUser {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  role: Role;
}

export type PersonalDataValues = z.infer<typeof personalDataSchema>;

export type PersonalDataErrorKey =
  | 'form.emailRequired'
  | 'form.emailInvalid'
  | 'form.emailTaken'
  | 'form.firstNameRequired'
  | 'form.lastNameRequired'
  | 'form.phoneRequired'
  | 'form.phoneInvalid';
