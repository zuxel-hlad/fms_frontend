import { render, screen } from '@testing-library/react';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';

import { I18nProvider } from '@/app/i18n/i18n-provider';
import { AuthLayout } from '@/app/layouts/auth-layout';

test('shows the page under the header without a sidebar', () => {
  const router = createMemoryRouter([
    { path: '/', Component: AuthLayout, children: [{ index: true, element: <main>Сторінка</main> }] },
  ]);

  render(
    <I18nProvider>
      <RouterProvider router={router} />
    </I18nProvider>,
  );

  expect(screen.getByRole('main').previousElementSibling).toBe(screen.getByRole('banner'));
  expect(screen.queryByRole('complementary')).not.toBeInTheDocument();
});
