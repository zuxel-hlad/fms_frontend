import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { indebtedClient, olena } from '@tests/client/fixtures';
import { createResponseError, renderWithProviders } from '@tests/providers';
import { signIn } from '@tests/session';

import type { Client } from '@/entities/client';
import { createClient, updateClient } from '@/entities/client/api/client-api';
import { ClientForm } from '@/pages/clients/ui/client-form';
import { removeTokens } from '@/shared/api';
import { showErrorToast, showSuccessToast } from '@/shared/kit';

vi.mock('@/entities/client/api/client-api', () => ({ createClient: vi.fn(), updateClient: vi.fn() }));

vi.mock('@/shared/kit/toast', () => ({ showErrorToast: vi.fn(), showSuccessToast: vi.fn(), Toaster: vi.fn() }));

const onSaved = vi.fn<() => void>();
const onCancel = vi.fn<() => void>();

const renderForm = (client?: Client): void =>
  renderWithProviders(
    <ClientForm
      client={client}
      onSaved={onSaved}
      onCancel={onCancel}
    />,
  );

const change = async (label: string, value: string): Promise<void> => {
  await userEvent.clear(screen.getByLabelText(label));
  await userEvent.type(screen.getByLabelText(label), value);
};

const fillNewClient = async (): Promise<void> => {
  await change('Ім’я', ' Олена ');
  await change('Email', 'Olena@HotBox.test');
  await change('Пароль', 'secret-password');
};

const submit = (name = 'Зберегти'): Promise<void> => userEvent.click(screen.getByRole('button', { name }));

beforeEach(() => {
  vi.clearAllMocks();
  signIn();
});

afterEach(() => removeTokens());

test('creates a client without a phone and does not send the bonuses', async () => {
  vi.mocked(createClient).mockResolvedValue(olena);
  renderForm();
  expect(screen.getByRole('button', { name: 'Створити' })).toBeDisabled();
  expect(screen.queryByLabelText('Бонуси')).not.toBeInTheDocument();

  await fillNewClient();
  await submit('Створити');

  await waitFor(() => expect(onSaved).toHaveBeenCalledOnce());
  expect(createClient).toHaveBeenCalledExactlyOnceWith({
    username: 'Олена',
    email: olena.email,
    phone: '',
    password: 'secret-password',
  });
  expect(updateClient).not.toHaveBeenCalled();
  expect(showSuccessToast).toHaveBeenCalledExactlyOnceWith('Клієнта додано');
});

test('shows the errors of a new client under their fields and sends nothing', async () => {
  renderForm();

  await change('Пароль', 'short');
  await submit('Створити');

  await waitFor(() => expect(screen.getByLabelText('Ім’я')).toHaveAccessibleDescription('Введіть ім’я'));
  expect(screen.getByLabelText('Email')).toHaveAccessibleDescription('Введіть email');
  expect(screen.getByLabelText('Пароль')).toHaveAccessibleDescription('Мінімум 8 символів');
  expect(createClient).not.toHaveBeenCalled();
});

test.each([
  ['Username has been taken', 'Ім’я', 'Це ім’я вже зайняте'],
  ['Email has been taken', 'Email', 'Цей email вже зайнятий'],
])('explains the answer "%s" to a creation under the field', async (message, label, text) => {
  vi.mocked(createClient).mockRejectedValue(createResponseError(422, message));
  renderForm();

  await fillNewClient();
  await submit('Створити');

  await waitFor(() => expect(screen.getByLabelText(label)).toHaveAccessibleDescription(text));
  expect(showErrorToast).not.toHaveBeenCalled();
  expect(onSaved).not.toHaveBeenCalled();
});

test('sends only the changed fields', async () => {
  renderForm(olena);
  vi.mocked(updateClient).mockResolvedValue(olena);
  expect(screen.getByRole('button', { name: 'Зберегти' })).toBeDisabled();
  expect(screen.queryByLabelText('Пароль')).not.toBeInTheDocument();

  await change('Бонуси', '300');
  await userEvent.clear(screen.getByLabelText('Телефон'));
  await submit();

  await waitFor(() => expect(onSaved).toHaveBeenCalledOnce());
  expect(updateClient).toHaveBeenCalledExactlyOnceWith(olena.id, {
    bonuses: 300,
    expectedBonuses: olena.bonuses,
    phone: '',
  });
  expect(showSuccessToast).toHaveBeenCalledExactlyOnceWith('Зміни збережено');
});

test('saves another field of a client with a negative balance without the bonuses', async () => {
  renderForm(indebtedClient);
  vi.mocked(updateClient).mockResolvedValue(indebtedClient);
  expect(screen.getByLabelText('Бонуси')).toHaveValue('-50');

  await change('Телефон', '+380501112233');
  await submit();

  await waitFor(() => expect(onSaved).toHaveBeenCalledOnce());
  expect(updateClient).toHaveBeenCalledExactlyOnceWith(olena.id, { phone: '+380501112233' });
});

test('lets a negative balance become zero but not another negative one', async () => {
  renderForm(indebtedClient);
  vi.mocked(updateClient).mockResolvedValue(olena);

  await change('Бонуси', '-20');
  await submit();
  await waitFor(() => expect(screen.getByLabelText('Бонуси')).toHaveAccessibleDescription('Ціле число від 0'));
  expect(updateClient).not.toHaveBeenCalled();

  await change('Бонуси', '0');
  await submit();
  await waitFor(() => expect(onSaved).toHaveBeenCalledOnce());
  expect(updateClient).toHaveBeenCalledExactlyOnceWith(olena.id, { bonuses: 0, expectedBonuses: -50 });
});

test('explains that an email typed in another case is already taken', async () => {
  renderForm(olena);
  vi.mocked(updateClient).mockRejectedValue(createResponseError(422, 'Email has been taken'));

  await change('Email', 'Andrii@HotBox.test');
  await submit();

  await waitFor(() => expect(screen.getByLabelText('Email')).toHaveAccessibleDescription('Цей email вже зайнятий'));
  expect(updateClient).toHaveBeenCalledExactlyOnceWith(olena.id, { email: 'andrii@hotbox.test' });
});

test('shows an error under the field and sends nothing', async () => {
  renderForm(olena);
  await change('Бонуси', '-5');
  await submit();

  await waitFor(() => expect(screen.getByLabelText('Бонуси')).toHaveAccessibleDescription('Ціле число від 0'));
  expect(updateClient).not.toHaveBeenCalled();
});

test.each([
  [422, 'Username has been taken', 'Ім’я', 'Це ім’я вже зайняте'],
  [422, 'Email has been taken', 'Email', 'Цей email вже зайнятий'],
  [400, ['phone must be a valid phone number'], 'Телефон', 'Некоректний телефон'],
])('explains a %i answer "%s" under the field', async (status, message, label, text) => {
  renderForm(olena);
  vi.mocked(updateClient).mockRejectedValue(createResponseError(status, message));

  await change('Ім’я', 'Оля');
  await submit();

  await waitFor(() => expect(screen.getByLabelText(label)).toHaveAccessibleDescription(text));
  expect(showErrorToast).not.toHaveBeenCalled();
  expect(onSaved).not.toHaveBeenCalled();
});

test('closes when the client no longer exists', async () => {
  renderForm(olena);
  vi.mocked(updateClient).mockRejectedValue(createResponseError(404, 'User not found'));

  await change('Ім’я', 'Оля');
  await submit();

  await waitFor(() => expect(onSaved).toHaveBeenCalledOnce());
  expect(showErrorToast).toHaveBeenCalledExactlyOnceWith('Цього клієнта вже немає');
});

test('closes without saving when the bonuses were changed meanwhile', async () => {
  renderForm(olena);
  vi.mocked(updateClient).mockRejectedValue(createResponseError(409, 'Bonuses have been changed'));

  await change('Бонуси', '300');
  await submit();

  await waitFor(() => expect(onSaved).toHaveBeenCalledOnce());
  expect(showErrorToast).toHaveBeenCalledExactlyOnceWith('Бонуси клієнта щойно змінилися. Відкрийте його ще раз');
  expect(showSuccessToast).not.toHaveBeenCalled();
});
