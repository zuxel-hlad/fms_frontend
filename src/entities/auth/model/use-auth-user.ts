import { useQuery } from '@tanstack/react-query';

import { authUserQuery } from './auth-user-query';
import type { AuthUser } from './types';

interface AuthUserState {
  user: AuthUser | undefined;
  isUserLoading: boolean;
}

export function useAuthUser(): AuthUserState {
  const { data: user, isLoading: isUserLoading } = useQuery<AuthUser, Error, AuthUser, string[]>(authUserQuery);

  return { user, isUserLoading };
}
