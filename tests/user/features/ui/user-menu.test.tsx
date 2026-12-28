import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { admin, signIn } from '@tests/session';
import type { JSX } from 'react';
import { MemoryRouter } from 'react-router';

import { I18nProvider } from '@/app/i18n/i18n-provider';
import { LOGGED_IN_USER_QUERY_KEY } from '@/entities/user';
import { UserMenu } from '@/features/user';
import { getRefreshToken, onTokenChange, removeTokens } from '@/shared/api';
import { REFRESH_TOKEN } from '@/shared/config';

const renderMenu = (): (() => void) => {
  const client = new QueryClient();
  client.setQueryData([LOGGED_IN_USER_QUERY_KEY], admin);

  const createMenu = (): JSX.Element => (
    <I18nProvider>
      <QueryClientProvider client={client}>
        <MemoryRouter>
          <UserMenu />
        </MemoryRouter>
      </QueryClientProvider>
    </I18nProvider>
  );

  const { rerender } = render(createMenu());

  return () => rerender(createMenu());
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

test('logs out only after the menu has closed', async () => {
  const menuCountsOnLogout: number[] = [];
  signIn();
  onTestFinished(
    onTokenChange(({ name, value }) => {
      if (name === REFRESH_TOKEN && !value) {
        menuCountsOnLogout.push(document.querySelectorAll('[role="menu"][data-open]').length);
      }
    }),
  );
  renderMenu();

  await openMenu();
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Вийти' }));

  await waitFor(() => expect(getRefreshToken()).toBeUndefined());
  expect(menuCountsOnLogout).toEqual([0]);
});

test('stays signed in when the menu is opened after a new login', async () => {
  signIn();
  const rerenderMenu = renderMenu();
  await openMenu();
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Вийти' }));
  await waitFor(() => expect(getRefreshToken()).toBeUndefined());

  signIn();
  rerenderMenu();
  await openMenu();
  expect(await screen.findByRole('menuitem', { name: 'Вийти' })).toBeInTheDocument();
  await userEvent.keyboard('{Escape}');
  await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());

  expect(getRefreshToken()).toBeDefined();
});
