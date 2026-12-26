import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';

import { I18nProvider } from '@/app/i18n/i18n-provider';
import { useSessionStore } from '@/entities/auth/model/session-store';
import { LogoutButton } from '@/features/auth';

function renderButton(): void {
  const router = createMemoryRouter([
    { path: '/', Component: LogoutButton },
    { path: '/login', element: <h1>Вхід</h1> },
  ]);

  render(
    <I18nProvider>
      <RouterProvider router={router} />
    </I18nProvider>,
  );
}

afterEach(() => act(() => useSessionStore.getState().signOut()));

test('is hidden for a signed out user', () => {
  renderButton();

  expect(screen.queryByRole('button', { name: 'Вийти' })).not.toBeInTheDocument();
});

test('signs out and opens the login page', async () => {
  useSessionStore.getState().signIn();
  renderButton();

  await userEvent.click(screen.getByRole('button', { name: 'Вийти' }));

  expect(await screen.findByRole('heading', { name: 'Вхід' })).toBeInTheDocument();
  expect(useSessionStore.getState().isAuthenticated).toBe(false);
});
