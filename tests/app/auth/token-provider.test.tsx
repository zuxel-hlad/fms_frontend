import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen } from '@testing-library/react';

import { TokenProvider } from '@/app/auth/token-provider';
import { router } from '@/app/router';
import { ACCESS_TOKEN, getAccessToken, REFRESH_TOKEN, removeTokens, saveToken } from '@/shared/api';

const renderProvider = (): QueryClient => {
  const queryClient = new QueryClient();

  render(
    <QueryClientProvider client={queryClient}>
      <TokenProvider>
        <p>content</p>
      </TokenProvider>
    </QueryClientProvider>,
  );

  return queryClient;
};

const signIn = (): void => {
  saveToken(REFRESH_TOKEN, { token: 'header.refresh.sign', expiresIn: 3600 });
  saveToken(ACCESS_TOKEN, { token: 'header.access.sign', expiresIn: 3600 });
};

afterEach(() => {
  act(() => removeTokens());
  vi.restoreAllMocks();
});

test('renders its children', () => {
  renderProvider();

  expect(screen.getByText('content')).toBeInTheDocument();
});

test('signs out everywhere when the refresh token disappears', () => {
  const navigate = vi.spyOn(router, 'navigate').mockResolvedValue();
  signIn();
  const queryClient = renderProvider();
  queryClient.setQueryData(['auth-user'], { id: 1 });

  act(() => removeTokens());

  expect(navigate).toHaveBeenCalledWith('/login');
  expect(getAccessToken()).toBeUndefined();
  expect(queryClient.getQueryData(['auth-user'])).toBeUndefined();
});

test('reloads the account when a new access token appears', () => {
  const queryClient = renderProvider();
  const invalidate = vi.spyOn(queryClient, 'invalidateQueries');

  act(() => signIn());

  expect(invalidate).toHaveBeenCalledWith({ queryKey: ['auth-user'] });
});
