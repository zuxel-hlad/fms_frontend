import { type AuthUser, Role } from '@/entities/user';
import { saveToken, type Token } from '@/shared/api';
import { ACCESS_TOKEN, REFRESH_TOKEN } from '@/shared/config';

export const createToken = (name: string): Token => ({ token: `header.${name}.sign`, expiresIn: 3600 });

export const tokens = { access: createToken('access'), refresh: createToken('refresh') };

export const admin: AuthUser = {
  id: 1,
  email: 'admin@hotbox.test',
  firstName: 'Марія',
  lastName: 'Савчук',
  phone: '+380503216587',
  role: Role.ADMIN,
};

export const signIn = (): void => {
  saveToken(ACCESS_TOKEN, tokens.access);
  saveToken(REFRESH_TOKEN, tokens.refresh);
};
