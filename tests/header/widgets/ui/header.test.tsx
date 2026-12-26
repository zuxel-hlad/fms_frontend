import { act, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { IntlProvider } from 'use-intl';

import { authUA } from '@/entities/auth';
import { useSessionStore } from '@/entities/auth/model/session-store';
import { kitUA } from '@/shared/kit';
import { Header } from '@/widgets/header';

function renderHeader(): void {
  render(
    <IntlProvider
      locale="uk-UA"
      messages={{ ...authUA, ...kitUA }}
    >
      <MemoryRouter>
        <Header />
      </MemoryRouter>
    </IntlProvider>,
  );
}

afterEach(() => act(() => useSessionStore.getState().signOut()));

test('shows the home link, language switcher and theme button', () => {
  renderHeader();

  expect(screen.getByRole('banner')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'HotBox' })).toHaveAttribute('href', '/');
  expect(screen.getByRole('group', { name: 'Мова' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /тему/ })).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Вийти' })).not.toBeInTheDocument();
});

test('shows the logout button to a signed in user', () => {
  useSessionStore.getState().signIn();
  renderHeader();

  expect(screen.getByRole('button', { name: 'Вийти' })).toBeInTheDocument();
});
