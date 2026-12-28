import { data, redirect } from 'react-router';

import { queryClient } from '@/app/query-client';
import { authUserQuery, Role } from '@/entities/user';
import { getRefreshToken } from '@/shared/api';

const requireSession = (): void => {
  if (!getRefreshToken()) {
    throw redirect('/login');
  }
};

const requireAdminRole = (role: Role): void => {
  if (role !== Role.ADMIN) {
    throw data(null, { status: 403 });
  }
};

const handleUserError = (error: unknown): never => {
  if (!getRefreshToken()) {
    throw redirect('/session-expired');
  }

  throw error;
};

export const requireAdmin = async (): Promise<void> => {
  requireSession();
  const user = await queryClient.query(authUserQuery).catch(handleUserError);
  requireAdminRole(user.role);
};

export const redirectAuthorized = (): void => {
  if (getRefreshToken()) {
    throw redirect('/');
  }
};
