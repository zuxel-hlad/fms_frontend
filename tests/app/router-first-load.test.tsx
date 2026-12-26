import { render, screen } from '@testing-library/react';
import { signIn } from '@tests/session';
import { RouterProvider } from 'react-router/dom';

import { I18nProvider } from '@/app/i18n/i18n-provider';

vi.mock('@/entities/auth/api/auth-api', () => ({ getAuthUser: vi.fn(() => new Promise(() => {})), login: vi.fn() }));

test('shows a loading screen while the server is asked who is signed in', async () => {
  signIn();
  const { router } = await import('@/app/router');

  render(
    <I18nProvider>
      <RouterProvider router={router} />
    </I18nProvider>,
  );

  expect(screen.getByRole('status', { name: 'Завантаження' })).toBeInTheDocument();
});
