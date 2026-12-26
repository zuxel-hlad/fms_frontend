import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { IntlProvider } from 'use-intl';

import { authUA } from '@/entities/auth';
import { ErrorContent, errorUA } from '@/pages/error';

vi.mock('react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router')>()),
  useRouteError: () => new Error('secret details'),
}));

test('shows the message without its own header', () => {
  render(
    <IntlProvider
      locale="uk-UA"
      messages={{ ...errorUA, ...authUA }}
    >
      <MemoryRouter>
        <ErrorContent />
      </MemoryRouter>
    </IntlProvider>,
  );

  expect(screen.getByRole('main')).toHaveTextContent('Щось пішло не так');
  expect(screen.queryByRole('banner')).not.toBeInTheDocument();
});
