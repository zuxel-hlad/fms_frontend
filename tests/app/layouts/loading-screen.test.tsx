import { render, screen } from '@testing-library/react';
import { IntlProvider } from 'use-intl';

import { LoadingScreen } from '@/app/layouts/loading-screen';
import { kitUA } from '@/shared/kit';

test('announces that the page is loading', () => {
  render(
    <IntlProvider
      locale="uk-UA"
      messages={kitUA}
    >
      <LoadingScreen />
    </IntlProvider>,
  );

  expect(screen.getByRole('status', { name: 'Завантаження' })).toBeInTheDocument();
});
