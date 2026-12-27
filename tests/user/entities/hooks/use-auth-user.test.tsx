import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { admin } from '@tests/session';
import type { JSX, ReactNode } from 'react';

import { useAuthUser } from '@/entities/user';
import { getAuthUser } from '@/entities/user/api/user-api';

vi.mock('@/entities/user/api/user-api', () => ({ getAuthUser: vi.fn() }));

test('returns the logged in account', async () => {
  vi.mocked(getAuthUser).mockResolvedValue(admin);
  const client = new QueryClient();
  const wrapper = ({ children }: { children: ReactNode }): JSX.Element => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );

  const { result } = renderHook(() => useAuthUser(), { wrapper });

  expect(result.current.isUserLoading).toBe(true);
  await waitFor(() => expect(result.current.user).toEqual(admin));
  expect(client.getQueryData([result.current.loggedInUserQueryKey])).toEqual(admin);
});
