import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { signIn, tokens } from '@tests/session';
import { AxiosError, type AxiosResponse } from 'axios';
import { MemoryRouter, Route, Routes } from 'react-router';

import { I18nProvider } from '@/app/i18n/i18n-provider';
import { changePassword } from '@/entities/auth/api/auth-api';
import { ChangePasswordForm } from '@/features/auth';
import { getRefreshToken, removeTokens } from '@/shared/api';
import { showSuccessToast } from '@/shared/kit/toast/show-toast';

vi.mock('@/entities/auth/api/auth-api', () => ({ changePassword: vi.fn() }));

vi.mock('@/shared/kit/toast/show-toast', () => ({
  toastManager: {},
  showSuccessToast: vi.fn(),
  showErrorToast: vi.fn(),
}));

const rejection = (status: number): AxiosError =>
  new AxiosError('rejected', undefined, undefined, undefined, { status } as AxiosResponse);

const renderForm = (): void => {
  signIn();
  render(
    <I18nProvider>
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter>
          <Routes>
            <Route
              path="/"
              element={<ChangePasswordForm email="admin@hotbox.test" />}
            />
            <Route
              path="/login"
              element="Сторінка входу"
            />
            <Route
              path="/reset"
              element="Сторінка відновлення"
            />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    </I18nProvider>,
  );
};

const fill = async (oldPassword: string, newPassword: string, repeated: string = newPassword): Promise<void> => {
  await userEvent.type(screen.getByLabelText('Поточний пароль'), oldPassword);
  await userEvent.type(screen.getByLabelText('Новий пароль'), newPassword);
  await userEvent.type(screen.getByLabelText('Повторіть новий пароль'), repeated);
  await userEvent.click(screen.getByRole('button', { name: 'Змінити пароль' }));
};

afterEach(() => {
  removeTokens();
  vi.resetAllMocks();
});

test('tells password managers whose password changes and warns about the logout', () => {
  renderForm();

  expect(document.querySelector('input[autocomplete="username"]')).toHaveValue('admin@hotbox.test');
  expect(screen.getByLabelText('Поточний пароль')).toHaveAttribute('autocomplete', 'current-password');
  expect(screen.getByLabelText('Новий пароль')).toHaveAttribute('autocomplete', 'new-password');
  expect(screen.getByRole('note')).toHaveTextContent('вихід на всіх пристроях');
  expect(screen.getByRole('button', { name: 'Змінити пароль' })).toBeDisabled();
});

test('changes the password, says so and signs out', async () => {
  vi.mocked(changePassword).mockResolvedValue(tokens);
  renderForm();

  await fill('old-password', 'new-password');

  expect(await screen.findByText('Сторінка входу')).toBeInTheDocument();
  expect(getRefreshToken()).toBeUndefined();
  expect(showSuccessToast).toHaveBeenCalledWith('Пароль змінено. Увійдіть знову');
  expect(changePassword).toHaveBeenCalledWith(
    { oldPassword: 'old-password', newPassword: 'new-password', confirmPassword: 'new-password' },
    expect.anything(),
  );
});

test('reports a wrong current password under its field until it is edited', async () => {
  vi.mocked(changePassword).mockRejectedValue(rejection(422));
  renderForm();

  await fill('old-password', 'new-password');

  const oldPassword = screen.getByLabelText('Поточний пароль');
  await waitFor(() => expect(oldPassword).toHaveAccessibleDescription('Невірний поточний пароль'));
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  expect(getRefreshToken()).toBe(tokens.refresh.token);

  await userEvent.type(oldPassword, '1');

  await waitFor(() => expect(oldPassword).not.toHaveAccessibleDescription());
});

test('explains a failed request', async () => {
  vi.mocked(changePassword).mockRejectedValue(rejection(500));
  renderForm();

  await fill('old-password', 'new-password');

  expect(await screen.findByRole('alert')).toHaveTextContent('Щось пішло не так');
});

test('does not send the current password as the new one', async () => {
  renderForm();

  await fill('old-password', 'old-password');

  expect(screen.getByLabelText('Новий пароль')).toHaveAccessibleDescription('Новий пароль збігається з поточним');
  expect(changePassword).not.toHaveBeenCalled();
});

test('does not send passwords that differ', async () => {
  renderForm();

  await fill('old-password', 'new-password', 'another-one');

  expect(screen.getByLabelText('Повторіть новий пароль')).toHaveAccessibleDescription('Паролі не збігаються');
  expect(changePassword).not.toHaveBeenCalled();
});

test('turns the rules green once the new password meets them', async () => {
  renderForm();
  const rules = screen.getByText('Мінімум 8 символів · не збігається з поточним');
  expect(rules).not.toHaveClass('text-success');

  await userEvent.type(screen.getByLabelText('Новий пароль'), 'new-password');

  expect(rules).toHaveClass('text-success');
});

test('signs out to recover a forgotten current password', async () => {
  renderForm();

  await userEvent.click(screen.getByRole('button', { name: 'Забули поточний пароль?' }));

  expect(screen.getByText('Сторінка відновлення')).toBeInTheDocument();
  expect(getRefreshToken()).toBeUndefined();
});

test('does not open the password recovery while the new password is being saved', async () => {
  vi.mocked(changePassword).mockReturnValue(new Promise(() => {}));
  renderForm();

  await fill('old-password', 'new-password');

  expect(screen.getByRole('button', { name: 'Забули поточний пароль?' })).toBeDisabled();
});

test('reports the current password typed as the new one before sending', async () => {
  renderForm();
  const newPassword = screen.getByLabelText('Новий пароль');
  await userEvent.type(screen.getByLabelText('Поточний пароль'), '11111111');

  await userEvent.type(newPassword, '11111111');
  expect(newPassword).toHaveAccessibleDescription('Новий пароль збігається з поточним');

  await userEvent.type(screen.getByLabelText('Поточний пароль'), '2');
  expect(newPassword).not.toHaveAccessibleDescription('Новий пароль збігається з поточним');
});

test('confirms the repeat only when the new password differs from the current one', async () => {
  renderForm();
  const repeated = screen.getByLabelText('Повторіть новий пароль');
  await userEvent.type(screen.getByLabelText('Поточний пароль'), '11111111');
  await userEvent.type(screen.getByLabelText('Новий пароль'), '11111111');

  await userEvent.type(repeated, '11111111');
  expect(repeated).not.toHaveAccessibleDescription();

  await userEvent.type(screen.getByLabelText('Поточний пароль'), '2');
  expect(repeated).toHaveAccessibleDescription('Паролі збігаються');
});
