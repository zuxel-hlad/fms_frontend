import { render, screen } from '@testing-library/react';

import { I18nProvider } from '@/app/i18n/i18n-provider';
import { SecuritySection } from '@/features/auth/ui/security-section';

test('offers to change the password and warns about the logout', () => {
  render(
    <I18nProvider>
      <SecuritySection />
    </I18nProvider>,
  );

  expect(screen.getByRole('heading', { level: 2, name: 'Безпека' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Змінити пароль' })).toBeInTheDocument();
  expect(screen.getByRole('note')).toHaveTextContent('вихід на всіх пристроях');
});
