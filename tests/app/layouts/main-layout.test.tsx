import { render, screen } from '@testing-library/react';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';

import { I18nProvider } from '@/app/i18n/i18n-provider';
import { MainLayout } from '@/app/layouts/main-layout';

test('shows the sidebar, the header with the title of the route and the page', () => {
  const router = createMemoryRouter([
    {
      path: '/',
      Component: MainLayout,
      children: [{ index: true, element: <main>Сторінка</main>, handle: { titleKey: 'orders.title' } }],
    },
  ]);

  render(
    <I18nProvider>
      <RouterProvider router={router} />
    </I18nProvider>,
  );

  const page = screen.getByRole('main');
  expect(page).toHaveTextContent('Сторінка');
  expect(page.previousElementSibling).toBe(screen.getByRole('banner'));
  expect(screen.getByRole('heading', { name: 'Замовлення' })).toBeInTheDocument();
  expect(screen.getByRole('complementary')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Піци' })).toHaveAttribute('href', '/pizzas');
});
