import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { tokens } from '@tests/session';
import { AxiosError, type AxiosResponse } from 'axios';
import type { JSX } from 'react';
import { MemoryRouter, useLocation } from 'react-router';
import { IntlProvider } from 'use-intl';

import { authUA, useLogin } from '@/entities/auth';
import { login } from '@/entities/auth/api/auth-api';
import { getRefreshToken, removeTokens } from '@/shared/api';
import { getAccessToken } from '@/shared/api/tokens';
import { kitUA } from '@/shared/kit';

vi.mock('@/entities/auth/api/auth-api', () => ({ getAuthUser: vi.fn(), login: vi.fn() }));

function Harness(): JSX.Element {
  const { register, errorMsg, onSubmit } = useLogin();
  const { pathname } = useLocation();

  return (
    <form onSubmit={onSubmit}>
      <input
        aria-label="email"
        {...register('email')}
      />
      <input
        aria-label="password"
        {...register('password')}
      />
      <button type="submit">submit</button>
      <p role="alert">{errorMsg}</p>
      <p role="status">{pathname}</p>
    </form>
  );
}

const submit = async (): Promise<void> => {
  render(
    <IntlProvider
      locale="uk-UA"
      messages={{ ...authUA, ...kitUA }}
    >
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter initialEntries={['/login']}>
          <Harness />
        </MemoryRouter>
      </QueryClientProvider>
    </IntlProvider>,
  );

  await userEvent.type(screen.getByLabelText('email'), 'admin@hotbox.test');
  await userEvent.type(screen.getByLabelText('password'), 'secret-password');
  await userEvent.click(screen.getByRole('button', { name: 'submit' }));
};

afterEach(() => removeTokens());

test('saves the tokens and goes to the home page', async () => {
  vi.mocked(login).mockResolvedValue(tokens);

  await submit();

  await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(/^\/$/));
  expect(getAccessToken()).toBe(tokens.access.token);
  expect(getRefreshToken()).toBe(tokens.refresh.token);
});

test.each([
  [422, 'Невірний email або пароль'],
  [500, 'Щось пішло не так'],
])('explains a %i answer', async (status, message) => {
  vi.mocked(login).mockRejectedValue(
    new AxiosError('rejected', undefined, undefined, undefined, { status } as AxiosResponse),
  );

  await submit();

  await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(message));
  expect(screen.getByRole('status')).toHaveTextContent('/login');
  expect(getRefreshToken()).toBeUndefined();
});
