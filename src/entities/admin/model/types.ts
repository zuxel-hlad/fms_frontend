import type { RegisterValues } from '@/entities/auth/@x/admin';
import type { AuthUser } from '@/entities/user/@x/admin';

export type Admin = AuthUser;

export type AdminFormValues = RegisterValues;

export interface AdminListParams {
  page: number;
  pageSize: number;
}
