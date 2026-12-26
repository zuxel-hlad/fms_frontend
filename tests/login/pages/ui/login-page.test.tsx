import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';

import { I18nProvider } from '@/app/i18n/i18n-provider';
import { LoginPage } from '@/pages/login';

test('shows the title above the sign-in form', () => {
  const router = createMemoryRouter([{ path: '/', Component: LoginPage }]);

  render(
    <I18nProvider>
      <QueryClientProvider client={new QueryClient()}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </I18nProvider>,
  );

  expect(screen.getByRole('heading', { name: 'Вхід' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Увійти' })).toHaveAttribute('type', 'submit');
});
