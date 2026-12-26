import { render, screen } from '@testing-library/react';
import { IntlProvider } from 'use-intl';

import { Footer, footerUA } from '@/widgets/footer';

test('shows the brand, links, contacts and legal line', () => {
  render(
    <IntlProvider
      locale="uk-UA"
      messages={footerUA}
    >
      <Footer />
    </IntlProvider>,
  );

  expect(screen.getByRole('contentinfo')).toHaveClass('hidden', 'lg:block');
  expect(screen.getByText('HotBox')).toBeInTheDocument();
  expect(screen.getByRole('navigation')).toBeInTheDocument();
  expect(screen.getByText('+38 050 648 26 43')).toBeInTheDocument();
  expect(screen.getByText(/© HotBox Pizza/)).toBeInTheDocument();
});
