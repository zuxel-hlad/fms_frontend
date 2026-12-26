import { queryOptions } from '@tanstack/react-query';

import { getAuthUser } from '../api/auth-api';

export const authUserQuery = queryOptions({
  queryKey: ['auth-user'],
  queryFn: getAuthUser,
  staleTime: Infinity,
});
