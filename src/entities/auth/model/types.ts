export type Role = 'ADMIN' | 'CLIENT';

export interface AuthUser {
  id: number;
  email: string;
  role: Role;
}
