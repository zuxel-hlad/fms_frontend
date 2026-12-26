import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';

import { I18nProvider } from '@/app/i18n/i18n-provider';
import { RegisterForm } from '@/features/auth';

const renderForm = (): void => {
  render(
    <I18nProvider>
      <MemoryRouter>
        <RegisterForm />
      </MemoryRouter>
    </I18nProvider>,
  );
};

test.each([
  ['Email', 'username'],
  ['Ім’я', 'given-name'],
  ['Прізвище', 'family-name'],
  ['Телефон', 'tel'],
  ['Пароль', 'new-password'],
])('has the field %s', (label, autoComplete) => {
  renderForm();

  expect(screen.getByLabelText(label)).toHaveAttribute('autocomplete', autoComplete);
});

test('cannot be submitted while it is empty', () => {
  renderForm();

  expect(screen.getByRole('button', { name: 'Створити акаунт' })).toBeDisabled();
});

test('links to the login page', () => {
  renderForm();

  expect(screen.getByRole('link', { name: 'Увійти' })).toHaveAttribute('href', '/login');
});

test('does not rate a password that is not typed yet', () => {
  renderForm();

  expect(screen.queryByText(/Надійність/)).not.toBeInTheDocument();
});
