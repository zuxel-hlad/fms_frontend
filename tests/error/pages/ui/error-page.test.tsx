import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { signIn } from '@tests/session';
import type { JSX } from 'react';
import { createMemoryRouter, data } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { IntlProvider } from 'use-intl';

import { authUA } from '@/entities/auth';
import { ErrorPage, errorUA } from '@/pages/error';
import { getRefreshToken, removeTokens } from '@/shared/api';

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
      messages={{ ...errorUA, ...authUA }}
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
});

test('shows a not found message for an unknown address', () => {
  signIn();
  renderAt('/unknown');

  expect(screen.getByRole('heading', { name: 'Сторінку не знайдено' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'На головну' })).toHaveAttribute('href', '/');
  expect(screen.queryByRole('button', { name: 'Вийти' })).not.toBeInTheDocument();
});

test('shows a general message without error details when a page crashes', () => {
  renderAt('/');

  expect(screen.getByRole('heading', { name: 'Щось пішло не так' })).toBeInTheDocument();
  expect(screen.queryByText(/secret details/)).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Вийти' })).not.toBeInTheDocument();
});

test('lets a signed in user log out after a failure', async () => {
  signIn();
  renderAt('/');

  expect(screen.getByRole('link', { name: 'На головну' })).toBeInTheDocument();

  await userEvent.click(screen.getByRole('button', { name: 'Вийти' }));

  expect(getRefreshToken()).toBeUndefined();
});

test('offers to log out when there is no access', async () => {
  const router = createMemoryRouter([
    {
      path: '/',
      Component: BrokenPage,
      ErrorBoundary: ErrorPage,
      loader: () => {
        throw data(null, { status: 403 });
      },
    },
  ]);

  render(
    <IntlProvider
      locale="uk-UA"
      messages={{ ...errorUA, ...authUA }}
    >
      <RouterProvider router={router} />
    </IntlProvider>,
  );

  expect(await screen.findByRole('heading', { name: 'Немає доступу' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Вийти' })).toBeInTheDocument();
  expect(screen.queryByRole('link', { name: 'На головну' })).not.toBeInTheDocument();
});
