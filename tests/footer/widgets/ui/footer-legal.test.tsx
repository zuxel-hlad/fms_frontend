import { render, screen } from '@testing-library/react';
import { IntlProvider } from 'use-intl';

import { footerEN, footerUA } from '@/widgets/footer';
import { FooterLegal } from '@/widgets/footer/ui/footer-legal';

test.each([
  ['uk-UA', footerUA, '© HotBox Pizza. Усі права захищено.', 'Дизайн і розробка: Станіслав'],
  ['en-US', footerEN, '© HotBox Pizza. All rights reserved.', 'Designed and developed by Stanislav'],
] as const)('shows the rights and credits in %s', (locale, messages, rights, credits) => {
  render(
    <IntlProvider
      locale={locale}
      messages={messages}
    >
      <FooterLegal />
    </IntlProvider>,
  );

  expect(screen.getByText(rights)).toBeInTheDocument();
  expect(screen.getByText(credits)).toBeInTheDocument();
});
