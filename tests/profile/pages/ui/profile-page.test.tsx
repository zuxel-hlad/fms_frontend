import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { admin } from '@tests/session';
import { MemoryRouter } from 'react-router';

import { I18nProvider } from '@/app/i18n/i18n-provider';
import { LOGGED_IN_USER_QUERY_KEY } from '@/entities/user';
import { ProfilePage } from '@/pages/profile';

test('shows the account, its data, security and logout', () => {
  const client = new QueryClient();
  client.setQueryData([LOGGED_IN_USER_QUERY_KEY], admin);

  render(
    <I18nProvider>
      <QueryClientProvider client={client}>
        <MemoryRouter>
          <ProfilePage />
        </MemoryRouter>
      </QueryClientProvider>
    </I18nProvider>,
  );

  expect(screen.getByRole('heading', { name: 'Марія Савчук' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Особисті дані' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Безпека' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Вийти' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Марія Савчук' })).toAppearBefore(
    screen.getByRole('heading', { name: 'Особисті дані' }),
  );
  expect(screen.getByRole('button', { name: 'Вийти' })).toAppearBefore(
    screen.getByRole('heading', { name: 'Особисті дані' }),
  );
});
