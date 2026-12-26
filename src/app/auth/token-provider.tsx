import { type ReactNode, useEffect } from 'react';
import type { CookieChangeOptions } from 'universal-cookie';

import { queryClient } from '@/app/query-client';
import { router } from '@/app/router';
import { LOGGED_IN_USER_QUERY_KEY } from '@/entities/auth';
import { onTokenChange, removeAccessToken } from '@/shared/api';
import { ACCESS_TOKEN, REFRESH_TOKEN } from '@/shared/config';

interface TokenProviderProps {
  children: ReactNode;
}

const endSession = (): void => {
  removeAccessToken();
  queryClient.clear();
  void router.navigate('/session-expired');
};

const recheckCurrentPage = (): void => {
  const { pathname, search } = router.state.location;

  void router.navigate({ pathname, search }, { replace: true });
};

const reloadUser = (): void => void queryClient.invalidateQueries({ queryKey: [LOGGED_IN_USER_QUERY_KEY] });

const handleTokenChange = ({ name, value }: CookieChangeOptions): void => {
  if (name === REFRESH_TOKEN && !value) {
    endSession();
  }

  if (name === REFRESH_TOKEN && value) {
    recheckCurrentPage();
  }

  if (name === ACCESS_TOKEN && value) {
    reloadUser();
  }
};

export function TokenProvider({ children }: TokenProviderProps): ReactNode {
  useEffect(() => onTokenChange(handleTokenChange), []);

  return children;
}
