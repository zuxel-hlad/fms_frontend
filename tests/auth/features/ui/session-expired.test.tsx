import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';

import { I18nProvider } from '@/app/i18n/i18n-provider';
import { SessionExpired } from '@/features/auth';

test('says that the session has ended and leads to the login page', () => {
  render(
    <I18nProvider>
      <MemoryRouter>
        <SessionExpired />
      </MemoryRouter>
    </I18nProvider>,
  );

  expect(screen.getByRole('heading', { name: 'Сесія завершилася' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Увійти знову' })).toHaveAttribute('href', '/login');
});
