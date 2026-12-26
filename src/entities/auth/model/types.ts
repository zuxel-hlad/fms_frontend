export enum Role {
  ADMIN = 'ADMIN',
  CLIENT = 'CLIENT',
}

export interface AuthUser {
  id: number;
  email: string;
  role: Role;
}
