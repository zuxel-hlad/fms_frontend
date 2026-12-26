import { render, screen } from '@testing-library/react';
import { RouterProvider } from 'react-router/dom';

import { I18nProvider } from '@/app/i18n/i18n-provider';
import { router } from '@/app/router';

test('shows the error page for an unknown address', async () => {
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  await router.navigate('/unknown');

  render(
    <I18nProvider>
      <RouterProvider router={router} />
    </I18nProvider>,
  );

  expect(screen.getByRole('heading', { name: 'Сторінку не знайдено' })).toBeInTheDocument();
});

test('shows the home page between the header and the footer', async () => {
  await router.navigate('/');

  render(
    <I18nProvider>
      <RouterProvider router={router} />
    </I18nProvider>,
  );

  expect(screen.getByRole('banner')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Натисни мене' })).toBeInTheDocument();
  expect(screen.getByRole('contentinfo')).toBeInTheDocument();
});

test('shows the login page without the footer', async () => {
  await router.navigate('/login');

  render(
    <I18nProvider>
      <RouterProvider router={router} />
    </I18nProvider>,
  );

  expect(screen.getByRole('heading', { name: 'Вхід' })).toBeInTheDocument();
  expect(screen.queryByRole('contentinfo')).not.toBeInTheDocument();
});
