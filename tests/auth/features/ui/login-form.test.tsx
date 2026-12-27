import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';

import { I18nProvider } from '@/app/i18n/i18n-provider';
import { login } from '@/entities/auth/api/auth-api';
import { LoginForm } from '@/features/auth';
import { useLocaleStore } from '@/shared/i18n';

vi.mock('@/entities/auth/api/auth-api', () => ({ login: vi.fn() }));

const renderForm = (): void => {
  const router = createMemoryRouter(
    [
      { path: '/', element: <h1>Головна</h1> },
      { path: '/login', Component: LoginForm },
    ],
    { initialEntries: ['/login'] },
  );

  render(
    <I18nProvider>
      <QueryClientProvider client={new QueryClient()}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </I18nProvider>,
  );
};

afterEach(() =>
  act(() => {
    useLocaleStore.getState().setLocale('uk-UA');
  }),
);

test('enables the button only when both fields are filled', async () => {
  renderForm();
  const button = screen.getByRole('button', { name: 'Увійти' });

  expect(button).toBeDisabled();

  await userEvent.type(screen.getByLabelText('Email'), 'admin@hotbox.test');
  expect(button).toBeDisabled();

  await userEvent.type(screen.getByLabelText('Пароль'), 'secret-password');
  expect(button).toBeEnabled();

  await userEvent.clear(screen.getByLabelText('Email'));
  expect(button).toBeDisabled();
});

test('shows errors in the current language and stays on the page', async () => {
  renderForm();
  const email = screen.getByLabelText('Email');
  const password = screen.getByLabelText('Пароль');

  await userEvent.type(email, 'admin');
  await userEvent.type(password, 'secret-password');
  await userEvent.click(screen.getByRole('button', { name: 'Увійти' }));

  expect(email).toHaveAccessibleDescription('Некоректний email');

  await userEvent.clear(email);
  await userEvent.clear(password);

  expect(email).toHaveAccessibleDescription('Введіть email');
  expect(password).toHaveAccessibleDescription('Введіть пароль');

  await userEvent.type(password, '1234567');

  expect(password).toHaveAccessibleDescription('Мінімум 8 символів');

  act(() => useLocaleStore.getState().setLocale('en-US'));

  expect(password).toHaveAccessibleDescription('At least 8 characters');

  expect(email).toHaveAccessibleDescription('Enter your email');
});

test('asks for more characters only while the password is too short', async () => {
  renderForm();
  const password = screen.getByLabelText('Пароль');
  expect(password).not.toHaveAccessibleDescription();

  await userEvent.type(password, '1234567');
  expect(password).toHaveAccessibleDescription('Мінімум 8 символів');

  await userEvent.type(password, '8');
  expect(password).not.toHaveAccessibleDescription();
});

test('sends the values once and shows the progress while waiting for the answer', async () => {
  vi.mocked(login).mockReturnValue(new Promise(() => {}));
  renderForm();

  await userEvent.type(screen.getByLabelText('Email'), 'admin@hotbox.test');
  await userEvent.type(screen.getByLabelText('Пароль'), 'secret-password');
  await userEvent.click(screen.getByRole('button', { name: 'Увійти' }));

  expect(vi.mocked(login).mock.lastCall?.[0]).toEqual({ email: 'admin@hotbox.test', password: 'secret-password' });
  const button = await screen.findByRole('button', { name: 'Входимо…' });
  await userEvent.click(button);
  await userEvent.type(screen.getByLabelText('Пароль'), '{Enter}');

  expect(button).toHaveAttribute('aria-disabled', 'true');
  expect(login).toHaveBeenCalledOnce();
});

test('shows an example address in the empty email field', () => {
  renderForm();

  expect(screen.getByLabelText('Email')).toHaveAttribute('placeholder', 'hotboxpizza@gmail.com');
});

test('links to the registration page', () => {
  renderForm();

  expect(screen.getByRole('link', { name: 'Зареєструватися' })).toHaveAttribute('href', '/register');
});

test('links to the password reset page', () => {
  renderForm();

  expect(screen.getByRole('link', { name: 'Забули пароль?' })).toHaveAttribute('href', '/reset');
});
