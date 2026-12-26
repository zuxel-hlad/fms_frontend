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
