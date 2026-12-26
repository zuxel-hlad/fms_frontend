import { render, screen } from '@testing-library/react';
import { IntlProvider } from 'use-intl';

import { footerUA } from '@/widgets/footer';
import { FooterNav } from '@/widgets/footer/ui/footer-nav';

test('shows the translated links', () => {
  render(
    <IntlProvider
      locale="uk-UA"
      messages={footerUA}
    >
      <FooterNav />
    </IntlProvider>,
  );

  expect(screen.getByRole('navigation', { name: 'Корисні посилання' })).toBeInTheDocument();
  expect(screen.getAllByRole('link').map((link) => link.textContent)).toEqual([
    'Доставка і оплата',
    'Бонусна програма',
    'Контакти',
  ]);
});
