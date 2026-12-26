import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { tokens } from '@tests/session';
import { AxiosError, type AxiosResponse } from 'axios';
import type { JSX } from 'react';
import { MemoryRouter, useLocation } from 'react-router';
import { IntlProvider } from 'use-intl';

import { authUA, useRegister } from '@/entities/auth';
import { registerAdmin } from '@/entities/auth/api/auth-api';
import { getRefreshToken, removeTokens } from '@/shared/api';
import { getAccessToken } from '@/shared/api/tokens';
import { kitUA } from '@/shared/kit';

vi.mock('@/entities/auth/api/auth-api', () => ({ getAuthUser: vi.fn(), login: vi.fn(), registerAdmin: vi.fn() }));

const FIELDS = ['email', 'password', 'firstName', 'lastName', 'phone'] as const;

const typed = {
  email: 'admin@hotbox.test',
  password: 'secret-password',
  firstName: ' Андрій ',
  lastName: 'Бондар',
  phone: '+380 (50) 123-45-67',
};

function Harness(): JSX.Element {
  const { register, errors, errorMsg, isSubmitDisabled, onSubmit } = useRegister();
  const { pathname } = useLocation();

  return (
    <form
      noValidate
      onSubmit={onSubmit}
    >
      {FIELDS.map((field) => (
        <div key={field}>
          <input
            aria-label={field}
            {...register(field)}
          />
          <span data-testid={`${field}-error`}>{errors[field]}</span>
        </div>
      ))}
      <button
        type="submit"
        disabled={isSubmitDisabled}
      >
        submit
      </button>
      <p role="alert">{errorMsg}</p>
      <p role="status">{pathname}</p>
    </form>
  );
}

const renderHarness = (): void => {
  render(
    <IntlProvider
      locale="uk-UA"
      messages={{ ...authUA, ...kitUA }}
    >
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter initialEntries={['/register']}>
          <Harness />
        </MemoryRouter>
      </QueryClientProvider>
    </IntlProvider>,
  );
};

const fill = async (): Promise<void> => {
  for (const field of FIELDS) {
    await userEvent.type(screen.getByLabelText(field), typed[field]);
  }
};

const submit = async (): Promise<void> => {
  renderHarness();
  await fill();
  await userEvent.click(screen.getByRole('button', { name: 'submit' }));
};

const rejectWith = (status: number, message?: string | string[]): void => {
  vi.mocked(registerAdmin).mockRejectedValue(
    new AxiosError('rejected', undefined, undefined, undefined, {
      status,
      data: message === undefined ? '' : { message },
    } as AxiosResponse),
  );
};

afterEach(() => removeTokens());

test('cannot be submitted until every field is filled', async () => {
  renderHarness();
  const button = screen.getByRole('button', { name: 'submit' });

  expect(button).toBeDisabled();

  await fill();
  expect(button).toBeEnabled();

  await userEvent.clear(screen.getByLabelText('lastName'));
  expect(button).toBeDisabled();
});

test('sends cleaned values, saves the tokens and goes to the home page', async () => {
  vi.mocked(registerAdmin).mockResolvedValue(tokens);

  await submit();

  await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(/^\/$/));
  expect(vi.mocked(registerAdmin).mock.lastCall?.[0]).toEqual({
    ...typed,
    firstName: 'Андрій',
    phone: '+380501234567',
  });
  expect(getAccessToken()).toBe(tokens.access.token);
  expect(getRefreshToken()).toBe(tokens.refresh.token);
});

test.each([
  [422, 'Email has been taken', 'email', 'Цей email вже зайнятий'],
  [400, ['phone must be a valid phone number'], 'phone', 'Некоректний телефон'],
])('shows a %i answer under its field until it is edited', async (status, message, field, text) => {
  rejectWith(status, message);

  await submit();

  await waitFor(() => expect(screen.getByTestId(`${field}-error`)).toHaveTextContent(text));
  expect(screen.getByLabelText(field)).toHaveFocus();
  expect(screen.getByRole('alert')).toBeEmptyDOMElement();
  expect(screen.getByRole('status')).toHaveTextContent('/register');

  await userEvent.type(screen.getByLabelText(field), '{Backspace}');

  await waitFor(() => expect(screen.getByTestId(`${field}-error`)).not.toHaveTextContent(text));
});

test.each([
  [400, ['lastName should not be empty']],
  [500, 'Internal server error'],
  [400, undefined],
])('explains a %i answer as an unknown error', async (status, message) => {
  rejectWith(status, message);

  await submit();

  await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Щось пішло не так'));
  expect(screen.getByTestId('phone-error')).toBeEmptyDOMElement();
  expect(getRefreshToken()).toBeUndefined();
});
