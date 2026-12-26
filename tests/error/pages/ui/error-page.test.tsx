import { render, screen } from '@testing-library/react';
import type { JSX } from 'react';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { IntlProvider } from 'use-intl';

import { ErrorPage, errorUA } from '@/pages/error';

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
      messages={errorUA}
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
  vi.restoreAllMocks();
});

test('shows a not found message for an unknown address', () => {
  renderAt('/unknown');

  expect(screen.getByRole('heading', { name: 'Сторінку не знайдено' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'На головну' })).toHaveAttribute('href', '/');
});

test('shows a general message without error details when a page crashes', () => {
  renderAt('/');

  expect(screen.getByRole('heading', { name: 'Щось пішло не так' })).toBeInTheDocument();
  expect(screen.queryByText(/secret details/)).not.toBeInTheDocument();
});
