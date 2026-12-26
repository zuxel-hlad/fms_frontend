import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { tokens } from '@tests/session';
import { AxiosError, type AxiosResponse } from 'axios';
import { MemoryRouter } from 'react-router';

import { I18nProvider } from '@/app/i18n/i18n-provider';
import { resetPassword } from '@/entities/auth/api/auth-api';
import { NewPasswordForm } from '@/features/auth';
import { getRefreshToken, removeTokens } from '@/shared/api';

vi.mock('@/entities/auth/api/auth-api', () => ({
  getAuthUser: vi.fn(),
  sendResetCode: vi.fn(),
  resetPassword: vi.fn(),
}));

const onCodeRejected = vi.fn<() => void>();

const rejection = (status: number): AxiosError =>
  new AxiosError('rejected', undefined, undefined, undefined, { status } as AxiosResponse);

const renderForm = (): void => {
  render(
    <I18nProvider>
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter>
          <NewPasswordForm
            email="admin@hotbox.test"
            code="390724"
            onCodeRejected={onCodeRejected}
          />
        </MemoryRouter>
      </QueryClientProvider>
    </I18nProvider>,
  );
};

const submit = async (password: string, repeated: string = password): Promise<void> => {
  await userEvent.type(screen.getByLabelText('Новий пароль'), password);
  await userEvent.type(screen.getByLabelText('Повторіть пароль'), repeated);
  await userEvent.click(screen.getByRole('button', { name: 'Зберегти пароль' }));
};

afterEach(() => {
  removeTokens();
  vi.resetAllMocks();
});

test('saves the password and signs in', async () => {
  vi.mocked(resetPassword).mockResolvedValue(tokens);
  renderForm();

  await submit('secret-password');

  await waitFor(() => expect(getRefreshToken()).toBe(tokens.refresh.token));
  expect(resetPassword).toHaveBeenCalledWith({
    email: 'admin@hotbox.test',
    code: '390724',
    password: 'secret-password',
  });
});

test('does not save passwords that differ', async () => {
  renderForm();

  await submit('secret-password', 'another-password');

  expect(screen.getByLabelText('Повторіть пароль')).toHaveAccessibleDescription('Паролі не збігаються');
  expect(resetPassword).not.toHaveBeenCalled();
});

test('reports a rejected code', async () => {
  vi.mocked(resetPassword).mockRejectedValue(rejection(422));
  renderForm();

  await submit('secret-password');

  await waitFor(() => expect(onCodeRejected).toHaveBeenCalledOnce());
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

test('explains a failed request', async () => {
  vi.mocked(resetPassword).mockRejectedValue(rejection(500));
  renderForm();

  await submit('secret-password');

  expect(await screen.findByRole('alert')).toHaveTextContent('Щось пішло не так');
  expect(onCodeRejected).not.toHaveBeenCalled();
});

test('asks for more characters only while the password is too short', async () => {
  renderForm();
  const password = screen.getByLabelText('Новий пароль');
  expect(password).not.toHaveAccessibleDescription();

  await userEvent.type(password, '1234567');
  expect(password).toHaveAccessibleDescription('Мінімум 8 символів');

  await userEvent.type(password, '8');
  expect(password).not.toHaveAccessibleDescription();
});

test('confirms that the passwords match', async () => {
  renderForm();

  await userEvent.type(screen.getByLabelText('Новий пароль'), 'secret-password');
  await userEvent.type(screen.getByLabelText('Повторіть пароль'), 'secret-password');

  expect(screen.getByLabelText('Повторіть пароль')).toHaveAccessibleDescription('Паролі збігаються');
});

test('drops the mismatch error once the first field is fixed', async () => {
  renderForm();

  await submit('secret-passwor', 'secret-password');
  await userEvent.type(screen.getByLabelText('Новий пароль'), 'd');

  expect(screen.getByLabelText('Повторіть пароль')).toHaveAccessibleDescription('Паролі збігаються');
});

test('reports a mismatch while typing', async () => {
  renderForm();
  const repeated = screen.getByLabelText('Повторіть пароль');
  await userEvent.type(screen.getByLabelText('Новий пароль'), '123456789');

  await userEvent.type(repeated, '12345678');
  expect(repeated).not.toHaveAccessibleDescription();

  await userEvent.type(repeated, '0');
  expect(repeated).toHaveAccessibleDescription('Паролі не збігаються');
});
