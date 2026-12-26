import type { QueryClient } from '@tanstack/react-query';
import { redirect } from 'react-router';

import { getAccessToken, getRefreshToken, removeTokens } from '@/shared/api';

import { authUserQuery } from './auth-user-query';

async function isAdminSession(queryClient: QueryClient): Promise<boolean> {
  if (!getAccessToken() && !getRefreshToken()) {
    return false;
  }

  try {
    const user = await queryClient.fetchQuery(authUserQuery);

    return user.role === 'ADMIN';
  } catch {
    return false;
  }
}

export function requireAdmin(queryClient: QueryClient): () => Promise<null> {
  return async () => {
    if (await isAdminSession(queryClient)) {
      return null;
    }

    removeTokens();

    throw redirect('/login');
  };
}
