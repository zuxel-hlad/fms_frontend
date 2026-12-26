import { apiRequest, interceptedApiRequest, type Token } from '@/shared/api';

import type { LoginValues } from '../model/login-schema';
import type { AuthUser } from '../model/types';

export interface AuthTokens {
  access: Token;
  refresh: Token;
}

export function login(values: LoginValues): Promise<AuthTokens> {
  return apiRequest<AuthTokens>({ method: 'POST', url: '/auth/login', data: { user: values } });
}

export async function getAuthUser(): Promise<AuthUser> {
  const { user } = await interceptedApiRequest<{ user: AuthUser }>({ method: 'GET', url: '/user/me' });

  return user;
}
