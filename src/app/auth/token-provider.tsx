import { useQueryClient } from '@tanstack/react-query';
import { type ReactNode, useEffect } from 'react';

import { authUserQuery } from '@/entities/auth';
import { ACCESS_TOKEN, onTokenChange, REFRESH_TOKEN, removeAccessToken } from '@/shared/api';

import { router } from '../router';

interface TokenProviderProps {
  children: ReactNode;
}

export function TokenProvider({ children }: TokenProviderProps): ReactNode {
  const queryClient = useQueryClient();

  useEffect(
    () =>
      onTokenChange(({ name, value }) => {
        if (name === REFRESH_TOKEN && !value) {
          removeAccessToken();
          queryClient.clear();
          void router.navigate('/login');
        }

        if (name === ACCESS_TOKEN && value) {
          void queryClient.invalidateQueries({ queryKey: authUserQuery.queryKey });
        }
      }),
    [queryClient],
  );

  return children;
}
