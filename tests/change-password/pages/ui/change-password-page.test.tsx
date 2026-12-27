import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { admin } from '@tests/session';
import { MemoryRouter } from 'react-router';

import { I18nProvider } from '@/app/i18n/i18n-provider';
import { LOGGED_IN_USER_QUERY_KEY } from '@/entities/user';
import { ChangePasswordPage } from '@/pages/change-password';

test('shows whose password is changed and leads back to the profile', () => {
  const client = new QueryClient();
  client.setQueryData([LOGGED_IN_USER_QUERY_KEY], admin);

  render(
    <I18nProvider>
      <QueryClientProvider client={client}>
        <MemoryRouter>
          <ChangePasswordPage />
        </MemoryRouter>
      </QueryClientProvider>
    </I18nProvider>,
  );

  expect(screen.getByRole('heading', { level: 1, name: 'Зміна пароля' })).toBeInTheDocument();
  expect(screen.getByText(admin.email)).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Профіль' })).toHaveAttribute('href', '/profile');
});
