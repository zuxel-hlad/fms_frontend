import { queryOptions, useQuery } from '@tanstack/react-query';

import { getAuthUser } from '@/entities/auth/api/auth-api';
import type { AuthUser } from '@/entities/auth/model/types';

export const LOGGED_IN_USER_QUERY_KEY = 'loggedInUser';

export const authUserQuery = queryOptions({
  queryKey: [LOGGED_IN_USER_QUERY_KEY],
  queryFn: getAuthUser,
  staleTime: Infinity,
});

interface AuthUserState {
  user: AuthUser | undefined;
  isUserLoading: boolean;
  loggedInUserQueryKey: string;
}

export function useAuthUser(): AuthUserState {
  const { data: user, isLoading: isUserLoading } = useQuery<AuthUser, Error, AuthUser, string[]>(authUserQuery);

  const loggedInUserQueryKey = LOGGED_IN_USER_QUERY_KEY;

  return { user, isUserLoading, loggedInUserQueryKey };
}
