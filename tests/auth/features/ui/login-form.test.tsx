import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';

import { I18nProvider } from '@/app/i18n/i18n-provider';
import { useSessionStore } from '@/entities/auth/model/session-store';
import { LoginForm } from '@/features/auth';
import { useLocaleStore } from '@/shared/i18n';

function renderForm(): void {
  const router = createMemoryRouter(
    [
      { path: '/', element: <h1>Головна</h1> },
      { path: '/login', Component: LoginForm },
    ],
    { initialEntries: ['/login'] },
  );

  render(
    <I18nProvider>
      <RouterProvider router={router} />
    </I18nProvider>,
  );
}

afterEach(() =>
  act(() => {
    useLocaleStore.getState().setLocale('uk-UA');
    useSessionStore.getState().signOut();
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

  act(() => useLocaleStore.getState().setLocale('en-US'));

  expect(email).toHaveAccessibleDescription('Enter your email');
});

test('opens the home page after a valid submit', async () => {
  renderForm();

  await userEvent.type(screen.getByLabelText('Email'), 'admin@hotbox.test');
  await userEvent.type(screen.getByLabelText('Пароль'), 'secret-password');
  await userEvent.click(screen.getByRole('button', { name: 'Увійти' }));

  expect(await screen.findByRole('heading', { name: 'Головна' })).toBeInTheDocument();
  expect(useSessionStore.getState().isAuthenticated).toBe(true);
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
