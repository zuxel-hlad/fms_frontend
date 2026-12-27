import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { admin, signIn } from '@tests/session';
import { MemoryRouter } from 'react-router';

import { I18nProvider } from '@/app/i18n/i18n-provider';
import { LOGGED_IN_USER_QUERY_KEY } from '@/entities/user';
import { UserMenu } from '@/features/user';
import { getRefreshToken, removeTokens } from '@/shared/api';

const renderMenu = (): void => {
  const client = new QueryClient();
  client.setQueryData([LOGGED_IN_USER_QUERY_KEY], admin);

  render(
    <I18nProvider>
      <QueryClientProvider client={client}>
        <MemoryRouter>
          <UserMenu />
        </MemoryRouter>
      </QueryClientProvider>
    </I18nProvider>,
  );
};

const openMenu = (): Promise<void> => userEvent.click(screen.getByRole('button', { name: 'Меню користувача' }));

afterEach(() => {
  removeTokens();
});

test('is hidden for a signed out user', () => {
  renderMenu();

  expect(screen.queryByRole('button')).not.toBeInTheDocument();
});

test('links to the profile', async () => {
  signIn();
  renderMenu();

  await openMenu();

  expect(await screen.findByRole('menuitem', { name: 'Мій профіль' })).toHaveAttribute('href', '/profile');
});

test('removes the tokens on logout', async () => {
  signIn();
  renderMenu();

  await openMenu();
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Вийти' }));

  expect(getRefreshToken()).toBeUndefined();
});
