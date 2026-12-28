import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { signIn } from '@tests/session';
import type { JSX } from 'react';
import { createMemoryRouter, data } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { IntlProvider } from 'use-intl';

import { authUA } from '@/entities/auth';
import { userUA } from '@/entities/user';
import { ErrorPage, errorUA } from '@/pages/error';
import { getRefreshToken, removeTokens } from '@/shared/api';
import { kitUA } from '@/shared/kit';

function BrokenPage(): JSX.Element {
  throw new Error('secret details');
}

const renderAt = (path: string): void => {
  const router = createMemoryRouter([{ path: '/', Component: BrokenPage, ErrorBoundary: ErrorPage }], {
    initialEntries: [path],
  });

  render(
    <IntlProvider
      locale="uk-UA"
      messages={{ ...errorUA, ...authUA, ...userUA, ...kitUA }}
    >
      <RouterProvider router={router} />
    </IntlProvider>,
  );
};

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
  removeTokens();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const getMain = (): ReturnType<typeof within> => within(screen.getByRole('main'));

const stubReload = (): ReturnType<typeof vi.fn> => {
  const reload = vi.fn();
  vi.stubGlobal('location', { ...window.location, reload });

  return reload;
};

const renderWithLoader = (loader: () => null): void => {
  const router = createMemoryRouter([
    { path: '/', element: <p>loaded page</p>, ErrorBoundary: ErrorPage, loader, HydrateFallback: () => null },
    { path: '/login', element: <p>login page</p> },
  ]);

  render(
    <IntlProvider
      locale="uk-UA"
      messages={{ ...errorUA, ...authUA, ...userUA, ...kitUA }}
    >
      <RouterProvider router={router} />
    </IntlProvider>,
  );
};

test('shows a not found message for an unknown address', () => {
  signIn();
  renderAt('/unknown');

  expect(screen.getByText('404')).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Такої сторінки немає' })).toBeInTheDocument();
  expect(screen.getByRole('banner')).toBeInTheDocument();
  expect(getMain().getByRole('link', { name: 'На головну' })).toHaveAttribute('href', '/');
  expect(getMain().queryByRole('button')).not.toBeInTheDocument();
});

test('shows a general message without error details when a page crashes', () => {
  renderAt('/');

  expect(screen.getByText('500')).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Щось пішло не так' })).toBeInTheDocument();
  expect(screen.queryByText(/secret details/)).not.toBeInTheDocument();
  expect(getMain().getByRole('link', { name: 'На головну' })).toBeInTheDocument();
});

test('reloads the whole page on demand', async () => {
  const reload = stubReload();
  renderAt('/');

  await userEvent.click(screen.getByRole('button', { name: 'Оновити' }));

  expect(reload).toHaveBeenCalledOnce();
});

test('lets a user without access log out', async () => {
  signIn();
  renderWithLoader(() => {
    throw data(null, { status: 403 });
  });
  expect(await screen.findByRole('heading', { name: 'Немає доступу' })).toBeInTheDocument();
  expect(getMain().queryByRole('link', { name: 'На головну' })).not.toBeInTheDocument();

  await userEvent.click(getMain().getByRole('button', { name: 'Вийти' }));

  expect(await screen.findByText('login page')).toBeInTheDocument();
  expect(getRefreshToken()).toBeUndefined();
});

test('keeps the user menu in the header after a crash', () => {
  signIn();
  renderAt('/');

  expect(within(screen.getByRole('banner')).getByRole('button', { name: 'Меню користувача' })).toBeInTheDocument();
});
