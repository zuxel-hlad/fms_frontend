import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';

import { I18nProvider } from '@/app/i18n/i18n-provider';
import { registerAdmin } from '@/entities/auth/api/auth-api';
import { RegisterForm } from '@/features/auth';

vi.mock('@/entities/auth/api/auth-api', () => ({ getAuthUser: vi.fn(), login: vi.fn(), registerAdmin: vi.fn() }));

const renderForm = (): void => {
  render(
    <I18nProvider>
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter>
          <RegisterForm />
        </MemoryRouter>
      </QueryClientProvider>
    </I18nProvider>,
  );
};

const valid = {
  Email: 'admin@hotbox.test',
  'Ім’я': 'Андрій',
  Прізвище: 'Бондар',
  Телефон: '+380501234567',
  Пароль: 'secret-password',
};

const fill = async (values: Partial<typeof valid> = {}): Promise<void> => {
  for (const [label, value] of Object.entries({ ...valid, ...values })) {
    await userEvent.type(screen.getByLabelText(label), value);
  }
};

const submit = (): Promise<void> => userEvent.click(screen.getByRole('button', { name: 'Створити акаунт' }));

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

test('rates the password while it is typed', async () => {
  renderForm();
  const password = screen.getByLabelText('Пароль');

  expect(screen.queryByText(/Надійність/)).not.toBeInTheDocument();

  await userEvent.type(password, 'abcdef');
  expect(screen.getByText('Надійність: слабкий · 6 з 8 символів')).toBeInTheDocument();

  await userEvent.type(password, 'g1!');
  expect(screen.getByText('Надійність: надійний')).toBeInTheDocument();
});

test('shows the errors under their fields and sends nothing', async () => {
  renderForm();
  await fill({ Email: 'admin', 'Ім’я': ' ', Прізвище: ' ', Телефон: '+123', Пароль: '1234567' });

  await submit();

  expect(screen.getByLabelText('Email')).toHaveAccessibleDescription('Некоректний email');
  expect(screen.getByLabelText('Ім’я')).toHaveAccessibleDescription('Введіть ім’я');
  expect(screen.getByLabelText('Прізвище')).toHaveAccessibleDescription('Введіть прізвище');
  expect(screen.getByLabelText('Телефон')).toHaveAccessibleDescription('Некоректний телефон');
  expect(screen.getByLabelText('Пароль')).toHaveAccessibleDescription('Мінімум 8 символів');
  expect(registerAdmin).not.toHaveBeenCalled();
});

test('shows the progress while waiting for the answer', async () => {
  vi.mocked(registerAdmin).mockReturnValue(new Promise(() => {}));
  renderForm();
  await fill();

  await submit();

  expect(await screen.findByRole('button', { name: 'Створюємо акаунт…' })).toHaveAttribute('aria-disabled', 'true');
  expect(registerAdmin).toHaveBeenCalledOnce();
});

test('explains a failed request', async () => {
  vi.mocked(registerAdmin).mockRejectedValue(new Error('Network Error'));
  renderForm();
  await fill();

  await submit();

  expect(await screen.findByRole('alert')).toHaveTextContent('Щось пішло не так');
});

test('links to the login page', () => {
  renderForm();

  expect(screen.getByRole('link', { name: 'Увійти' })).toHaveAttribute('href', '/login');
});
