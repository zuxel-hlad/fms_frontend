import { render, screen } from '@testing-library/react';
import { signIn } from '@tests/session';
import { RouterProvider } from 'react-router/dom';

import { I18nProvider } from '@/app/i18n/i18n-provider';

vi.mock('@/entities/user/api/user-api', () => ({ getAuthUser: vi.fn(() => new Promise(() => {})) }));

test('shows a loading screen while the server is asked who is signed in', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  signIn();
  const { router } = await import('@/app/router');

  render(
    <I18nProvider>
      <RouterProvider router={router} />
    </I18nProvider>,
  );

  expect(screen.getByRole('status', { name: 'Завантаження' })).toBeInTheDocument();
  expect(warn).not.toHaveBeenCalled();
});
