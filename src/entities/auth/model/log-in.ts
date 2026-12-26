import { ACCESS_TOKEN, REFRESH_TOKEN, saveToken } from '@/shared/api';

import { login } from '../api/auth-api';
import type { LoginValues } from './login-schema';
import type { Role } from './types';

export class ForbiddenRoleError extends Error {}

function getTokenRole(token: string): Role | undefined {
  const payload = token.split('.')[1].replaceAll('-', '+').replaceAll('_', '/');

  return (JSON.parse(atob(payload)) as { role?: Role }).role;
}

export async function logIn(values: LoginValues): Promise<void> {
  const { access, refresh } = await login(values);

  if (getTokenRole(access.token) !== 'ADMIN') {
    throw new ForbiddenRoleError();
  }

  saveToken(REFRESH_TOKEN, refresh);
  saveToken(ACCESS_TOKEN, access);
}
