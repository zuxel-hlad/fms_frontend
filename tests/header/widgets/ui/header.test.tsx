import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { IntlProvider } from 'use-intl';

import { kitUA } from '@/shared/kit';
import { Header } from '@/widgets/header';

test('shows the home link, language switcher and theme button', () => {
  render(
    <IntlProvider
      locale="uk-UA"
      messages={kitUA}
    >
      <MemoryRouter>
        <Header />
      </MemoryRouter>
    </IntlProvider>,
  );

  expect(screen.getByRole('banner')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'HotBox' })).toHaveAttribute('href', '/');
  expect(screen.getByRole('group', { name: 'Мова' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /тему/ })).toBeInTheDocument();
});
