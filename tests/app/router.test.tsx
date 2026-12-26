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
