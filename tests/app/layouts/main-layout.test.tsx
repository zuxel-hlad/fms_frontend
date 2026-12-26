import { render, screen } from '@testing-library/react';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';

import { I18nProvider } from '@/app/i18n/i18n-provider';
import { MainLayout } from '@/app/layouts/main-layout';

test('shows the page between the header and the footer', () => {
  const router = createMemoryRouter([
    { path: '/', Component: MainLayout, children: [{ index: true, element: <main>Сторінка</main> }] },
  ]);

  render(
    <I18nProvider>
      <RouterProvider router={router} />
    </I18nProvider>,
  );

  const page = screen.getByRole('main');
  expect(page).toHaveTextContent('Сторінка');
  expect(page.previousElementSibling).toBe(screen.getByRole('banner'));
  expect(page.nextElementSibling).toBe(screen.getByRole('contentinfo'));
});
