import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';

import { I18nProvider } from '@/app/i18n/i18n-provider';
import { RegisterPage } from '@/pages/register';

test('shows the title above the registration form', () => {
  render(
    <I18nProvider>
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter>
          <RegisterPage />
        </MemoryRouter>
      </QueryClientProvider>
    </I18nProvider>,
  );

  expect(screen.getByRole('heading', { name: 'Реєстрація' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Створити акаунт' })).toHaveAttribute('type', 'submit');
});
