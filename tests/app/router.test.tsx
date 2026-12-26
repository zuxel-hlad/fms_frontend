import { QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { signIn, tokens } from '@tests/session';
import { AxiosError, type AxiosResponse } from 'axios';
import { RouterProvider } from 'react-router/dom';

import { TokenProvider } from '@/app/auth/token-provider';
import { I18nProvider } from '@/app/i18n/i18n-provider';
import { queryClient } from '@/app/query-client';
import { router } from '@/app/router';
import { Role } from '@/entities/auth';
import { getAuthUser, login } from '@/entities/auth/api/auth-api';
import { getRefreshToken, removeTokens } from '@/shared/api';
import { interceptedInstance } from '@/shared/api/intercepted-api-request';
import { getAccessToken } from '@/shared/api/tokens';
import { REFRESH_TOKEN } from '@/shared/config';

vi.mock('@/entities/auth/api/auth-api', () => ({
  getAuthUser: vi.fn(),
  login: vi.fn(),
  registerAdmin: vi.fn(),
  sendResetCode: vi.fn(),
}));

const mockAccount = (role: Role): void => {
  vi.mocked(login).mockResolvedValue(tokens);
  vi.mocked(getAuthUser).mockResolvedValue({ id: 1, email: 'admin@hotbox.test', role });
};

const openApp = async (path: string): Promise<void> => {
  await act(() => router.navigate(path));

  render(
    <I18nProvider>
      <QueryClientProvider client={queryClient}>
        <TokenProvider>
          <RouterProvider router={router} />
        </TokenProvider>
      </QueryClientProvider>
    </I18nProvider>,
  );
};

const submitForm = async (): Promise<void> => {
  await userEvent.type(await screen.findByLabelText('Email'), 'admin@hotbox.test');
  await userEvent.type(screen.getByLabelText('Пароль'), 'secret-password');
  await userEvent.click(screen.getByRole('button', { name: 'Увійти' }));
};

const findHomeButton = (): Promise<HTMLElement> => screen.findByRole('button', { name: 'Натисни мене' });

const findExpiredHeading = (): Promise<HTMLElement> => screen.findByRole('heading', { name: 'Сесія завершилася' });

const findLoginHeading = (): Promise<HTMLElement> => screen.findByRole('heading', { name: 'Вхід' });

afterEach(() => {
  act(() => removeTokens());
  queryClient.clear();
  vi.restoreAllMocks();
});

test('shows the error page for an unknown address', async () => {
  vi.spyOn(console, 'warn').mockImplementation(() => {});

  await openApp('/unknown');

  expect(await screen.findByRole('heading', { name: 'Такої сторінки немає' })).toBeInTheDocument();
});

test('shows the login page instead of the home page without tokens', async () => {
  await openApp('/');

  expect(await findLoginHeading()).toBeInTheDocument();
  expect(screen.queryByRole('contentinfo')).not.toBeInTheDocument();
});

test('shows the home page to a signed in admin and keeps them off the login page', async () => {
  mockAccount(Role.ADMIN);
  signIn();

  await openApp('/login');

  expect(await findHomeButton()).toBeInTheDocument();
  expect(screen.getByRole('banner')).toBeInTheDocument();
  expect(screen.getByRole('contentinfo')).toBeInTheDocument();
});

test('lets an admin in and closes the home page again after logout', async () => {
  mockAccount(Role.ADMIN);
  await openApp('/login');
  await submitForm();
  expect(await findHomeButton()).toBeInTheDocument();

  const visitedPaths: string[] = [];
  const unsubscribe = router.subscribe(({ location }) => visitedPaths.push(location.pathname));

  await userEvent.click(screen.getByRole('button', { name: 'Вийти' }));

  expect(await findLoginHeading()).toBeInTheDocument();
  unsubscribe();
  expect(visitedPaths).not.toContain('/session-expired');
  expect(getAccessToken()).toBeUndefined();
  expect(router.state.location.pathname).toBe('/login');

  await act(() => router.navigate('/'));

  expect(router.state.location.pathname).toBe('/login');
  expect(screen.queryByRole('button', { name: 'Натисни мене' })).not.toBeInTheDocument();
});

test('keeps the session while the server does not answer', async () => {
  const log = vi.spyOn(console, 'error');
  vi.mocked(getAuthUser).mockRejectedValue(new Error('Network Error'));
  signIn();

  await openApp('/');

  expect(await screen.findByRole('heading', { name: 'Щось пішло не так' })).toBeInTheDocument();
  expect(getAccessToken()).toBe(tokens.access.token);

  mockAccount(Role.ADMIN);
  await userEvent.click(screen.getByRole('link', { name: 'На головну' }));

  expect(await findHomeButton()).toBeInTheDocument();
  expect(log).not.toHaveBeenCalled();
});

test('shows a client that there is no access until they log out', async () => {
  mockAccount(Role.CLIENT);
  await openApp('/login');

  await submitForm();
  expect(await screen.findByRole('heading', { name: 'Немає доступу' })).toBeInTheDocument();

  await act(() => router.navigate('/login'));
  expect(await screen.findByRole('heading', { name: 'Немає доступу' })).toBeInTheDocument();
  expect(screen.queryByLabelText('Email')).not.toBeInTheDocument();

  await userEvent.click(within(screen.getByRole('main')).getByRole('button', { name: 'Вийти' }));

  expect(await findLoginHeading()).toBeInTheDocument();
  expect(router.state.location.pathname).toBe('/login');
  expect(getRefreshToken()).toBeUndefined();
});

test('leaves the login page when the tokens appear from another tab', async () => {
  mockAccount(Role.ADMIN);
  await openApp('/login');
  expect(await findLoginHeading()).toBeInTheDocument();

  act(() => signIn());

  expect(await findHomeButton()).toBeInTheDocument();
  expect(router.state.location.pathname).toBe('/');
});

test('says that the session has ended when the server rejects it', async () => {
  const actual = await vi.importActual<typeof import('@/entities/auth/api/auth-api')>('@/entities/auth/api/auth-api');
  const { adapter } = interceptedInstance.defaults;
  const log = vi.spyOn(console, 'error');
  const request = vi.fn((config) =>
    Promise.reject(new AxiosError('rejected', undefined, config, undefined, { status: 401 } as AxiosResponse)),
  );
  interceptedInstance.defaults.adapter = request;
  vi.mocked(getAuthUser).mockImplementation(actual.getAuthUser);
  await openApp('/login');
  expect(await findLoginHeading()).toBeInTheDocument();

  await act(async () => signIn());

  expect(await findExpiredHeading()).toBeInTheDocument();
  expect(request).toHaveBeenCalled();
  expect(router.state.location.pathname).toBe('/session-expired');
  expect(router.state.navigation.state).toBe('idle');
  expect(getRefreshToken()).toBeUndefined();
  expect(log).not.toHaveBeenCalled();
  interceptedInstance.defaults.adapter = adapter;
});

test('opens the registration page from the login page', async () => {
  await openApp('/login');

  await userEvent.click(await screen.findByRole('link', { name: 'Зареєструватися' }));

  expect(await screen.findByRole('heading', { name: 'Реєстрація' })).toBeInTheDocument();
});

test('opens the password recovery page from the login page', async () => {
  await openApp('/login');

  await userEvent.click(await screen.findByRole('link', { name: 'Забули пароль?' }));

  expect(await screen.findByRole('heading', { name: 'Відновлення пароля' })).toBeInTheDocument();
});

test('says that the session has ended when the refresh token expires before the next page', async () => {
  mockAccount(Role.ADMIN);
  signIn();
  await openApp('/');
  expect(await findHomeButton()).toBeInTheDocument();

  await act(async () => {
    document.cookie = `${REFRESH_TOKEN}=; path=/; max-age=0`;
    await router.navigate('/');
  });

  expect(await findExpiredHeading()).toBeInTheDocument();
  expect(router.state.location.pathname).toBe('/session-expired');
});

test('leaves the login page with an anchor in the address when the tokens appear from another tab', async () => {
  mockAccount(Role.ADMIN);
  await openApp('/login#form');
  expect(await findLoginHeading()).toBeInTheDocument();

  act(() => signIn());

  expect(await findHomeButton()).toBeInTheDocument();
  expect(router.state.location.pathname).toBe('/');
});
