import { render, screen, within } from '@testing-library/react';
import { Leaf } from 'lucide-react';
import { MemoryRouter } from 'react-router';
import { IntlProvider } from 'use-intl';

import { Sidebar, sidebarUA } from '@/widgets/sidebar';

const items = [
  { to: '/orders', label: 'Замовлення', Icon: Leaf },
  { to: '/pizzas', label: 'Піци', Icon: Leaf },
  { to: '/extras', label: 'Добавки', Icon: Leaf },
];

const renderSidebar = (path: string): void => {
  render(
    <IntlProvider
      locale="uk-UA"
      messages={sidebarUA}
    >
      <MemoryRouter initialEntries={[path]}>
        <Sidebar items={items} />
      </MemoryRouter>
    </IntlProvider>,
  );
};

test('links to the sections of the admin panel', () => {
  renderSidebar('/orders');

  const menu = within(screen.getByRole('complementary', { name: 'Адмін-меню' })).getByRole('navigation');

  expect(within(menu).getByRole('link', { name: 'Замовлення' })).toHaveAttribute('href', '/orders');
  expect(within(menu).getByRole('link', { name: 'Піци' })).toHaveAttribute('href', '/pizzas');
  expect(within(menu).getByRole('link', { name: 'Добавки' })).toHaveAttribute('href', '/extras');
});

test('marks the current section', () => {
  renderSidebar('/pizzas');

  expect(screen.getByRole('link', { name: 'Піци' })).toHaveAttribute('aria-current', 'page');
  expect(screen.getByRole('link', { name: 'Замовлення' })).not.toHaveAttribute('aria-current');
});

test('shows the panel name in the link to the orders', () => {
  renderSidebar('/orders');

  expect(screen.getByRole('link', { name: /Адмін-панель/ })).toHaveAttribute('href', '/orders');
});
