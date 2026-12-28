import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { I18nProvider } from '@/app/i18n/i18n-provider';
import { PasswordField } from '@/features/auth/ui/password-field';

test('shows and hides the password', async () => {
  render(
    <I18nProvider>
      <PasswordField label="Пароль" />
    </I18nProvider>,
  );
  const input = screen.getByLabelText('Пароль');

  expect(input).toHaveAttribute('type', 'password');
  expect(input).toHaveAttribute('placeholder', '********');

  await userEvent.click(screen.getByRole('button', { name: 'Показати пароль' }));
  expect(input).toHaveAttribute('type', 'text');
  expect(input).toHaveAttribute('spellcheck', 'false');
  expect(input).toHaveAttribute('autocapitalize', 'none');

  await userEvent.click(screen.getByRole('button', { name: 'Сховати пароль' }));
  expect(input).toHaveAttribute('type', 'password');
});
