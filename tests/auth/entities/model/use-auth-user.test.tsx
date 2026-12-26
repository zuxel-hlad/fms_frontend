import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { JSX, ReactNode } from 'react';

import { useAuthUser } from '@/entities/auth';
import { getAuthUser } from '@/entities/auth/api/auth-api';

vi.mock('@/entities/auth/api/auth-api', () => ({ getAuthUser: vi.fn() }));

test('returns the logged in account', async () => {
  const user = { id: 1, email: 'admin@hotbox.test', role: 'ADMIN' as const };
  vi.mocked(getAuthUser).mockResolvedValue(user);
  const client = new QueryClient();
  const wrapper = ({ children }: { children: ReactNode }): JSX.Element => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );

  const { result } = renderHook(() => useAuthUser(), { wrapper });

  expect(result.current.isUserLoading).toBe(true);
  await waitFor(() => expect(result.current.user).toEqual(user));
});
