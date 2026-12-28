import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { olena } from '@tests/client/fixtures';
import { createResponseError, renderWithProviders } from '@tests/providers';
import { signIn } from '@tests/session';

import { updateClient } from '@/entities/client/api/client-api';
import { ClientForm } from '@/pages/clients/ui/client-form';
import { removeTokens } from '@/shared/api';
import { showErrorToast, showSuccessToast } from '@/shared/kit';

vi.mock('@/entities/client/api/client-api', () => ({ updateClient: vi.fn() }));

vi.mock('@/shared/kit/toast', () => ({ showErrorToast: vi.fn(), showSuccessToast: vi.fn(), Toaster: vi.fn() }));

const onClose = vi.fn<() => void>();

const change = async (label: string, value: string): Promise<void> => {
  await userEvent.clear(screen.getByLabelText(label));
  await userEvent.type(screen.getByLabelText(label), value);
};

const submit = (): Promise<void> => userEvent.click(screen.getByRole('button', { name: 'Зберегти' }));

beforeEach(() => {
  vi.clearAllMocks();
  signIn();
  renderWithProviders(
    <ClientForm
      client={olena}
      onClose={onClose}
    />,
  );
});

afterEach(() => removeTokens());

test('sends only the changed fields', async () => {
  vi.mocked(updateClient).mockResolvedValue(olena);
  expect(screen.getByRole('button', { name: 'Зберегти' })).toBeDisabled();

  await change('Бонуси', '300');
  await userEvent.clear(screen.getByLabelText('Телефон'));
  await submit();

  await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
  expect(updateClient).toHaveBeenCalledExactlyOnceWith(olena.id, {
    bonuses: 300,
    expectedBonuses: olena.bonuses,
    phone: '',
  });
  expect(showSuccessToast).toHaveBeenCalledExactlyOnceWith('Зміни збережено');
});

test('explains that an email typed in another case is already taken', async () => {
  vi.mocked(updateClient).mockRejectedValue(createResponseError(422, 'Email has been taken'));

  await change('Email', 'Andrii@HotBox.test');
  await submit();

  await waitFor(() => expect(screen.getByLabelText('Email')).toHaveAccessibleDescription('Цей email вже зайнятий'));
  expect(updateClient).toHaveBeenCalledExactlyOnceWith(olena.id, { email: 'andrii@hotbox.test' });
});

test('shows an error under the field and sends nothing', async () => {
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
  vi.mocked(updateClient).mockRejectedValue(createResponseError(status, message));

  await change('Ім’я', 'Оля');
  await submit();

  await waitFor(() => expect(screen.getByLabelText(label)).toHaveAccessibleDescription(text));
  expect(showErrorToast).not.toHaveBeenCalled();
  expect(onClose).not.toHaveBeenCalled();
});

test('closes when the client no longer exists', async () => {
  vi.mocked(updateClient).mockRejectedValue(createResponseError(404, 'User not found'));

  await change('Ім’я', 'Оля');
  await submit();

  await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
  expect(showErrorToast).toHaveBeenCalledExactlyOnceWith('Цього клієнта вже немає');
});

test('closes without saving when the bonuses were changed meanwhile', async () => {
  vi.mocked(updateClient).mockRejectedValue(createResponseError(409, 'Bonuses have been changed'));

  await change('Бонуси', '300');
  await submit();

  await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
  expect(showErrorToast).toHaveBeenCalledExactlyOnceWith('Бонуси клієнта щойно змінилися. Відкрийте його ще раз');
  expect(showSuccessToast).not.toHaveBeenCalled();
});
