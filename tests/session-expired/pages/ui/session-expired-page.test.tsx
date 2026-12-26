import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';

import { I18nProvider } from '@/app/i18n/i18n-provider';
import { SessionExpiredPage } from '@/pages/session-expired';

test('says that the session has ended and leads to the login page', () => {
  render(
    <I18nProvider>
      <MemoryRouter>
        <SessionExpiredPage />
      </MemoryRouter>
    </I18nProvider>,
  );

  expect(screen.getByRole('heading', { name: 'Сесія завершилася' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Увійти знову' })).toHaveAttribute('href', '/login');
});
