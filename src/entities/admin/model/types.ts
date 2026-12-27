import type { AuthUser } from '@/entities/user/@x/admin';

export type Admin = AuthUser;

export interface AdminListParams {
  page: number;
  pageSize: number;
}
