import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { olena } from '@tests/admin/fixtures';
import { createResponseError, renderWithProviders } from '@tests/providers';
import { createToken, signIn, tokens } from '@tests/session';

import type { Admin } from '@/entities/admin';
import { registerAdmin } from '@/entities/auth/api/auth-api';
import { updatePersonalData } from '@/entities/user/api/user-api';
import { AdminForm } from '@/pages/admins/ui/admin-form';
import { getRefreshToken, removeTokens } from '@/shared/api';
import { getAccessToken } from '@/shared/api/tokens';
import { showErrorToast, showSuccessToast } from '@/shared/kit';

vi.mock('@/entities/auth/api/auth-api', () => ({ registerAdmin: vi.fn() }));

vi.mock('@/entities/user/api/user-api', () => ({ getAuthUser: vi.fn(), updatePersonalData: vi.fn() }));

vi.mock('@/shared/kit/toast', () => ({ showErrorToast: vi.fn(), showSuccessToast: vi.fn(), Toaster: vi.fn() }));

const onSaved = vi.fn<() => void>();
const onCancel = vi.fn<() => void>();

const renderForm = (admin?: Admin): void =>
  renderWithProviders(
    <AdminForm
      admin={admin}
      onSaved={onSaved}
      onCancel={onCancel}
    />,
  );

const change = async (label: string, value: string): Promise<void> => {
  await userEvent.clear(screen.getByLabelText(label));
  await userEvent.type(screen.getByLabelText(label), value);
};

const fillNewAdmin = async (): Promise<void> => {
  await change('Ім’я', ' Олена ');
  await change('Прізвище', 'Коваль');
  await change('Email', olena.email);
  await change('Телефон', '+380 67 123-45-67');
  await change('Пароль', 'secret-password');
};

const submit = (name: string): Promise<void> => userEvent.click(screen.getByRole('button', { name }));

beforeEach(() => {
  vi.clearAllMocks();
  signIn();
});

afterEach(() => removeTokens());

test('creates an administrator and keeps the current session', async () => {
  vi.mocked(registerAdmin).mockResolvedValue({ access: createToken('other'), refresh: createToken('other') });
  renderForm();
  expect(screen.getByRole('button', { name: 'Створити' })).toBeDisabled();

  await fillNewAdmin();
  await submit('Створити');

  await waitFor(() => expect(onSaved).toHaveBeenCalledOnce());
  expect(registerAdmin).toHaveBeenCalledExactlyOnceWith({
    firstName: 'Олена',
    lastName: 'Коваль',
    email: olena.email,
    phone: olena.phone,
    password: 'secret-password',
  });
  expect(getAccessToken()).toBe(tokens.access.token);
  expect(getRefreshToken()).toBe(tokens.refresh.token);
  expect(showSuccessToast).toHaveBeenCalledExactlyOnceWith('Адміністратора додано');
});

test('updates an administrator without a password', async () => {
  vi.mocked(updatePersonalData).mockResolvedValue(olena);
  renderForm(olena);
  expect(screen.queryByLabelText('Пароль')).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Зберегти' })).toBeDisabled();

  await change('Прізвище', 'Мельник');
  await submit('Зберегти');

  await waitFor(() => expect(onSaved).toHaveBeenCalledOnce());
  expect(updatePersonalData).toHaveBeenCalledExactlyOnceWith(olena.id, {
    firstName: 'Олена',
    lastName: 'Мельник',
    email: olena.email,
    phone: olena.phone,
  });
  expect(showSuccessToast).toHaveBeenCalledExactlyOnceWith('Зміни збережено');
});

test('shows the errors under their fields and sends nothing', async () => {
  renderForm();

  await change('Пароль', 'short');
  await submit('Створити');

  await waitFor(() => expect(screen.getByLabelText('Ім’я')).toHaveAccessibleDescription('Введіть ім’я'));
  expect(screen.getByLabelText('Email')).toHaveAccessibleDescription('Введіть email');
  expect(screen.getByLabelText('Пароль')).toHaveAccessibleDescription('Мінімум 8 символів');
  expect(registerAdmin).not.toHaveBeenCalled();
});

test.each([
  [422, 'Email has been taken', 'Email', 'Цей email вже зайнятий'],
  [400, ['phone must be a valid phone number'], 'Телефон', 'Некоректний телефон'],
])('explains a %i answer under the field', async (status, message, label, text) => {
  vi.mocked(registerAdmin).mockRejectedValue(createResponseError(status, message));
  renderForm();

  await fillNewAdmin();
  await submit('Створити');

  await waitFor(() => expect(screen.getByLabelText(label)).toHaveAccessibleDescription(text));
  expect(screen.getByLabelText(label)).toHaveFocus();
  expect(showErrorToast).not.toHaveBeenCalled();
  expect(onSaved).not.toHaveBeenCalled();
});

test.each([
  [404, 'Цього адміністратора вже видалено', 1],
  [500, 'Щось пішло не так', 0],
])('explains a %i answer to an update', async (status, text, closeCount) => {
  vi.mocked(updatePersonalData).mockRejectedValue(createResponseError(status, 'rejected'));
  renderForm(olena);

  await change('Прізвище', 'Мельник');
  await submit('Зберегти');

  await waitFor(() => expect(showErrorToast).toHaveBeenCalledExactlyOnceWith(text));
  expect(onSaved).toHaveBeenCalledTimes(closeCount);
});

test('locks the form while saving', async () => {
  vi.mocked(updatePersonalData).mockReturnValue(new Promise(() => {}));
  renderForm(olena);

  await change('Прізвище', 'Мельник{Enter}');

  expect(await screen.findByRole('button', { name: 'Зберігаємо…' })).toHaveAttribute('aria-disabled', 'true');
  expect(screen.getByRole('button', { name: 'Скасувати' })).toBeDisabled();
  screen.getAllByRole('textbox').forEach((field) => expect(field).toHaveAttribute('readonly'));
});
