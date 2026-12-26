import { render, screen } from '@testing-library/react';
import { IntlProvider } from 'use-intl';

import { HomePage, homeUA } from '@/pages/home';

test('shows the translated button', () => {
  render(
    <IntlProvider
      locale="uk-UA"
      messages={homeUA}
    >
      <HomePage />
    </IntlProvider>,
  );

  expect(screen.getByRole('button', { name: 'Натисни мене' })).toBeInTheDocument();
});
