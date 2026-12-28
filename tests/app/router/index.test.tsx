import { QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createPagedAdmins } from '@tests/admin/fixtures';
import { createPagedClients } from '@tests/client/fixtures';
import { createPagedOrders } from '@tests/order/fixtures';
import { createPagedPizzas } from '@tests/pizza/fixtures';
import { admin, signIn, tokens } from '@tests/session';
import { AxiosError, type AxiosResponse } from 'axios';
import { RouterProvider } from 'react-router/dom';

import { TokenProvider } from '@/app/auth/token-provider';
import { I18nProvider } from '@/app/i18n/i18n-provider';
import { queryClient } from '@/app/query-client';
import { router } from '@/app/router';
import { changePassword, login } from '@/entities/auth/api/auth-api';
import { Role } from '@/entities/user';
import { getAuthUser } from '@/entities/user/api/user-api';
import { ExtrasPage } from '@/pages/extras';
import { getRefreshToken, removeTokens } from '@/shared/api';
import { publicInstance } from '@/shared/api/api-request';
import { interceptedInstance } from '@/shared/api/intercepted-api-request';
import { getAccessToken } from '@/shared/api/tokens';
import { REFRESH_TOKEN } from '@/shared/config';

vi.mock('@/entities/user/api/user-api', () => ({ getAuthUser: vi.fn() }));

vi.mock('@/entities/extra-ingredient/api/extra-ingredient-api', () => ({
  getExtraIngredients: vi.fn(() => Promise.resolve([])),
}));

vi.mock('@/entities/admin/api/admin-api', () => ({
  getAdmins: vi.fn(() => Promise.resolve(createPagedAdmins([admin]))),
}));

vi.mock('@/entities/client/api/client-api', () => ({
  getClients: vi.fn(() => Promise.resolve(createPagedClients([]))),
}));

vi.mock('@/entities/order/api/order-api', () => ({
  getOrders: vi.fn(() => Promise.resolve(createPagedOrders([]))),
}));

vi.mock('@/entities/pizza/api/pizza-api', () => ({
  getPizzas: vi.fn(() => Promise.resolve(createPagedPizzas([]))),
}));

vi.mock('@/entities/auth/api/auth-api', () => ({
  login: vi.fn(),
  registerAdmin: vi.fn(),
  sendResetCode: vi.fn(),
  changePassword: vi.fn(),
}));

vi.mock('@/pages/extras', { spy: true });

const mockAccount = (role: Role): void => {
  vi.mocked(login).mockResolvedValue(tokens);
  vi.mocked(getAuthUser).mockResolvedValue({ ...admin, role });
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

const findHomeHeading = (): Promise<HTMLElement> => screen.findByRole('heading', { name: 'Замовлення' });

const openSection = async (name: string): Promise<void> => {
  await userEvent.click(screen.getByRole('link', { name }));
  expect(await screen.findByRole('heading', { name })).toBeInTheDocument();
};

const findExpiredHeading = (): Promise<HTMLElement> => screen.findByRole('heading', { name: 'Сесія завершилася' });

const findLoginHeading = (): Promise<HTMLElement> => screen.findByRole('heading', { name: 'Вхід' });

const recordPaths = (): string[] => {
  const paths: string[] = [];
  onTestFinished(router.subscribe(({ location }) => paths.push(location.pathname)));

  return paths;
};

afterEach(() => {
  act(() => removeTokens());
  queryClient.clear();
  vi.mocked(ExtrasPage).mockReset();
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
  expect(screen.queryByRole('complementary')).not.toBeInTheDocument();
});

test('shows the home page to a signed in admin and keeps them off the login page', async () => {
  mockAccount(Role.ADMIN);
  signIn();

  await openApp('/login');

  expect(await findHomeHeading()).toBeInTheDocument();
  expect(screen.getByRole('banner')).toBeInTheDocument();
  expect(screen.getByRole('complementary')).toBeInTheDocument();
});

test('lets an admin in and closes the home page again after logout', async () => {
  mockAccount(Role.ADMIN);
  await openApp('/login');
  await submitForm();
  expect(await findHomeHeading()).toBeInTheDocument();

  const visitedPaths = recordPaths();

  await userEvent.click(screen.getByRole('button', { name: 'Меню користувача' }));
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Вийти' }));

  expect(await findLoginHeading()).toBeInTheDocument();
  expect(visitedPaths).not.toContain('/session-expired');
  expect(getAccessToken()).toBeUndefined();
  expect(router.state.location.pathname).toBe('/login');

  await act(() => router.navigate('/'));

  expect(router.state.location.pathname).toBe('/login');
  expect(screen.queryByRole('heading', { name: 'Замовлення' })).not.toBeInTheDocument();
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

  expect(await findHomeHeading()).toBeInTheDocument();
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

  expect(await findHomeHeading()).toBeInTheDocument();
  expect(router.state.location.pathname).toBe('/orders');
});

test('says that the session has ended when the server rejects it', async () => {
  const actual = await vi.importActual<typeof import('@/entities/user/api/user-api')>('@/entities/user/api/user-api');
  const { adapter } = interceptedInstance.defaults;
  const { adapter: publicAdapter } = publicInstance.defaults;
  const log = vi.spyOn(console, 'error');
  const request = vi.fn((config) =>
    Promise.reject(new AxiosError('rejected', undefined, config, undefined, { status: 401 } as AxiosResponse)),
  );
  interceptedInstance.defaults.adapter = request;
  publicInstance.defaults.adapter = request;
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
  publicInstance.defaults.adapter = publicAdapter;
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
  expect(await findHomeHeading()).toBeInTheDocument();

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

  expect(await findHomeHeading()).toBeInTheDocument();
  expect(router.state.location.pathname).toBe('/orders');
});

test('opens every section from the sidebar and returns to it with Back after the logo', async () => {
  mockAccount(Role.ADMIN);
  signIn();
  await openApp('/orders');
  expect(await findHomeHeading()).toBeInTheDocument();

  await openSection('Піци');
  await openSection('Клієнти');
  await openSection('Адміністратори');
  await openSection('Замовлення');
  await openSection('Добавки');
  await userEvent.click(screen.getByRole('link', { name: /Адмін-панель/ }));
  expect(await findHomeHeading()).toBeInTheDocument();

  await act(() => router.navigate(-1));

  expect(await screen.findByRole('heading', { name: 'Добавки' })).toBeInTheDocument();
});

test('keeps the sidebar when a section crashes', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.mocked(ExtrasPage).mockImplementation(() => {
    throw new Error('broken section');
  });
  mockAccount(Role.ADMIN);
  signIn();

  await openApp('/extras');

  expect(await screen.findByRole('heading', { name: 'Щось пішло не так' })).toBeInTheDocument();
  expect(screen.getAllByRole('banner')).toHaveLength(1);

  await openSection('Піци');

  expect(screen.queryByRole('heading', { name: 'Щось пішло не так' })).not.toBeInTheDocument();
});

test('opens the profile from the user menu and keeps it out of the sidebar', async () => {
  mockAccount(Role.ADMIN);
  signIn();
  await openApp('/orders');
  expect(await findHomeHeading()).toBeInTheDocument();

  await userEvent.click(screen.getByRole('button', { name: 'Меню користувача' }));
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Мій профіль' }));

  expect(await screen.findByRole('heading', { level: 1, name: 'Профіль' })).toBeInTheDocument();
  expect(router.state.location.pathname).toBe('/profile');
  expect(within(screen.getByRole('complementary')).queryByRole('link', { name: 'Профіль' })).not.toBeInTheDocument();
});

test('logs out from the profile without asking for the account again', async () => {
  mockAccount(Role.ADMIN);
  signIn();
  await openApp('/profile');
  expect(await screen.findByRole('heading', { name: 'Марія Савчук' })).toBeInTheDocument();

  const callsBefore = vi.mocked(getAuthUser).mock.calls.length;
  const visitedPaths = recordPaths();

  await userEvent.click(within(screen.getByRole('main')).getByRole('button', { name: 'Вийти' }));

  expect(await findLoginHeading()).toBeInTheDocument();
  expect(visitedPaths).not.toContain('/session-expired');
  expect(getAuthUser).toHaveBeenCalledTimes(callsBefore);
});

test('opens the password change from the profile without the sidebar', async () => {
  mockAccount(Role.ADMIN);
  signIn();
  await openApp('/profile');

  await userEvent.click(await screen.findByRole('link', { name: 'Змінити пароль' }));

  expect(await screen.findByRole('heading', { name: 'Зміна пароля' })).toBeInTheDocument();
  expect(router.state.location.pathname).toBe('/profile/password');
  expect(screen.queryByRole('complementary')).not.toBeInTheDocument();
});

test('keeps a guest away from the password change', async () => {
  await openApp('/profile/password');

  expect(await findLoginHeading()).toBeInTheDocument();
  expect(router.state.location.pathname).toBe('/login');
});

test('forgets the typed passwords after going back to the profile', async () => {
  mockAccount(Role.ADMIN);
  signIn();
  await openApp('/profile/password');
  await userEvent.type(await screen.findByLabelText('Поточний пароль'), 'secret-password');

  await userEvent.click(within(screen.getByRole('main')).getByRole('link', { name: 'Профіль' }));
  await userEvent.click(await screen.findByRole('link', { name: 'Змінити пароль' }));

  expect(await screen.findByLabelText('Поточний пароль')).toHaveValue('');
});

test('opens the password recovery from the password change without ending on the expired session', async () => {
  mockAccount(Role.ADMIN);
  signIn();
  await openApp('/profile/password');
  const forgot = await screen.findByRole('button', { name: 'Забули поточний пароль?' });
  const visitedPaths = recordPaths();

  await userEvent.click(forgot);

  expect(await screen.findByRole('heading', { name: 'Відновлення пароля' })).toBeInTheDocument();
  expect(router.state.location.pathname).toBe('/reset');
  expect(visitedPaths).not.toContain('/session-expired');
});

test('opens the login page after the password is changed', async () => {
  mockAccount(Role.ADMIN);
  vi.mocked(changePassword).mockResolvedValue(tokens);
  signIn();
  await openApp('/profile/password');
  await userEvent.type(await screen.findByLabelText('Поточний пароль'), 'old-password');
  await userEvent.type(screen.getByLabelText('Новий пароль'), 'new-password');
  await userEvent.type(screen.getByLabelText('Повторіть новий пароль'), 'new-password');
  const visitedPaths = recordPaths();

  await userEvent.click(screen.getByRole('button', { name: 'Змінити пароль' }));

  expect(await findLoginHeading()).toBeInTheDocument();
  expect(router.state.location.pathname).toBe('/login');
  expect(visitedPaths).not.toContain('/session-expired');
});
