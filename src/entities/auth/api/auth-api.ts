import type { AxiosRequestConfig } from 'axios';

import { type AuthUser, type LoginValues, type RegisterValues, Role } from '@/entities/auth/model/types';
import { apiRequest, interceptedApiRequest, type Token } from '@/shared/api';

export interface AuthTokens {
  access: Token;
  refresh: Token;
}

export const login = (data: LoginValues): Promise<AuthTokens> => {
  const config: AxiosRequestConfig = {
    method: 'POST',
    url: '/auth/login',
    data: { user: data },
  };

  return apiRequest<AuthTokens>(config);
};

export const registerAdmin = (values: RegisterValues): Promise<AuthTokens> => {
  const config: AxiosRequestConfig = {
    method: 'POST',
    url: '/auth/register',
    data: { user: { ...values, role: Role.ADMIN } },
  };

  return apiRequest<AuthTokens>(config);
};

export const getAuthUser = async (): Promise<AuthUser> => {
  const config: AxiosRequestConfig = {
    method: 'GET',
    url: '/user/me',
  };

  const { user } = await interceptedApiRequest<{ user: AuthUser }>(config);

  return user;
};
