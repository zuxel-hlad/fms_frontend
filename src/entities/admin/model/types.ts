import type { RegisterValues } from '@/entities/auth/@x/admin';
import type { AuthUser } from '@/entities/user/@x/admin';

export type Admin = AuthUser;

export type AdminFormValues = RegisterValues;

export interface AdminFilters {
  search: string;
  orderId: string;
  userId: string;
}

export type AdminFilterParams = Partial<AdminFilters>;

export interface AdminListParams extends AdminFilterParams {
  page: number;
  pageSize: number;
}
