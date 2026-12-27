import { render, screen } from '@testing-library/react';
import { signIn } from '@tests/session';
import { MemoryRouter } from 'react-router';
import { IntlProvider } from 'use-intl';

import { authUA } from '@/entities/auth';
import { userUA } from '@/entities/user';
import { removeTokens } from '@/shared/api';
import { kitUA } from '@/shared/kit';
import { Header } from '@/widgets/header';

const renderHeader = (title?: string): void => {
  render(
    <IntlProvider
      locale="uk-UA"
      messages={{ ...authUA, ...userUA, ...kitUA }}
    >
      <MemoryRouter>
        <Header title={title} />
      </MemoryRouter>
    </IntlProvider>,
  );
};

afterEach(() => {
  removeTokens();
});

test('shows the home link, language switcher and theme button', () => {
  renderHeader();

  expect(screen.getByRole('banner')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'HotBox' })).toHaveAttribute('href', '/orders');
  expect(screen.getByRole('group', { name: 'Мова' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /тему/ })).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Меню користувача' })).not.toBeInTheDocument();
});

test('shows the user menu to a signed in user', () => {
  signIn();
  renderHeader();

  expect(screen.getByRole('button', { name: 'Меню користувача' })).toBeInTheDocument();
});

test('shows the page title in place of the logo on wide screens', () => {
  renderHeader('Замовлення');

  expect(screen.getByRole('heading', { level: 1, name: 'Замовлення' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'HotBox' })).toHaveClass('lg:hidden');
});
