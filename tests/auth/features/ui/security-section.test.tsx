import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';

import { I18nProvider } from '@/app/i18n/i18n-provider';
import { SecuritySection } from '@/features/auth/ui/security-section';

test('offers to change the password and warns about the logout', () => {
  render(
    <I18nProvider>
      <MemoryRouter>
        <SecuritySection />
      </MemoryRouter>
    </I18nProvider>,
  );

  expect(screen.getByRole('heading', { level: 2, name: 'Безпека' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Змінити пароль' })).toHaveAttribute('href', '/profile/password');
  expect(screen.getByRole('note')).toHaveTextContent('вихід на всіх пристроях');
});
