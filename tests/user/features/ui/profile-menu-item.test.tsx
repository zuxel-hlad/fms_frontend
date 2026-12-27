import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { admin } from '@tests/session';
import { MemoryRouter } from 'react-router';

import { I18nProvider } from '@/app/i18n/i18n-provider';
import { type AuthUser, LOGGED_IN_USER_QUERY_KEY, Role } from '@/entities/user';
import { ProfileMenuItem } from '@/features/user/ui/profile-menu-item';
import { DropdownMenu, DropdownMenuContent } from '@/shared/ui/dropdown-menu';

const renderItem = (user: AuthUser): void => {
  const client = new QueryClient();
  client.setQueryData([LOGGED_IN_USER_QUERY_KEY], user);

  render(
    <I18nProvider>
      <QueryClientProvider client={client}>
        <MemoryRouter>
          <DropdownMenu open>
            <DropdownMenuContent>
              <ProfileMenuItem />
            </DropdownMenuContent>
          </DropdownMenu>
        </MemoryRouter>
      </QueryClientProvider>
    </I18nProvider>,
  );
};

test('links an admin to the profile', () => {
  renderItem(admin);

  expect(screen.getByRole('menuitem', { name: 'Мій профіль' })).toHaveAttribute('href', '/profile');
});

test('is hidden from a client', () => {
  renderItem({ ...admin, role: Role.CLIENT });

  expect(screen.queryByRole('menuitem')).not.toBeInTheDocument();
});
