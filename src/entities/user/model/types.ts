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
