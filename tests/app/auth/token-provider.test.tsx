import { act, render, screen, waitFor } from '@testing-library/react';
import { signIn } from '@tests/session';

import { TokenProvider } from '@/app/auth/token-provider';
import { queryClient } from '@/app/query-client';
import { router } from '@/app/router';
import { LOGGED_IN_USER_QUERY_KEY } from '@/entities/user';
import { removeTokens } from '@/shared/api';
import { getAccessToken } from '@/shared/api/tokens';
import { REFRESH_TOKEN } from '@/shared/config';

const renderProvider = (): void => {
  render(
    <TokenProvider>
      <p>content</p>
    </TokenProvider>,
  );
};

const expireRefreshToken = (): void => {
  document.cookie = `${REFRESH_TOKEN}=; path=/; max-age=0`;
};

afterEach(() => {
  act(() => removeTokens());
  queryClient.clear();
  vi.restoreAllMocks();
});

test('renders its children', () => {
  renderProvider();

  expect(screen.getByText('content')).toBeInTheDocument();
});

test('signs out everywhere when only the refresh token disappears', async () => {
  const navigate = vi.spyOn(router, 'navigate').mockResolvedValue();
  signIn();
  renderProvider();
  queryClient.setQueryData([LOGGED_IN_USER_QUERY_KEY], { id: 1 });

  expireRefreshToken();

  await waitFor(() => expect(navigate).toHaveBeenCalledWith('/session-expired'));
  expect(getAccessToken()).toBeUndefined();
  expect(queryClient.getQueryData([LOGGED_IN_USER_QUERY_KEY])).toBeUndefined();
});

test('checks the current page again when a refresh token appears', () => {
  const navigate = vi.spyOn(router, 'navigate').mockResolvedValue();
  renderProvider();

  act(() => signIn());

  const { pathname, search } = router.state.location;
  expect(navigate).toHaveBeenCalledWith({ pathname, search }, { replace: true });
});

test('reloads the account when a new access token appears', () => {
  renderProvider();
  const invalidate = vi.spyOn(queryClient, 'invalidateQueries');

  act(() => signIn());

  expect(invalidate).toHaveBeenCalledWith({ queryKey: [LOGGED_IN_USER_QUERY_KEY] });
});
