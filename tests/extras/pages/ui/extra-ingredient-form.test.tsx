import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { bacon } from '@tests/extra-ingredient/fixtures';
import { createResponseError, renderWithProviders } from '@tests/providers';
import { signIn } from '@tests/session';

import type { ExtraIngredient } from '@/entities/extra-ingredient';
import { createExtraIngredient, updateExtraIngredient } from '@/entities/extra-ingredient/api/extra-ingredient-api';
import { ExtraIngredientForm } from '@/pages/extras/ui/extra-ingredient-form';
import { removeTokens } from '@/shared/api';
import { showErrorToast, showSuccessToast } from '@/shared/kit';

vi.mock('@/entities/extra-ingredient/api/extra-ingredient-api', () => ({
  createExtraIngredient: vi.fn(),
  updateExtraIngredient: vi.fn(),
}));

vi.mock('@/shared/kit/toast', () => ({ showErrorToast: vi.fn(), showSuccessToast: vi.fn(), Toaster: vi.fn() }));

const onClose = vi.fn<() => void>();

const renderForm = (extraIngredient?: ExtraIngredient): void =>
  renderWithProviders(
    <ExtraIngredientForm
      extraIngredient={extraIngredient}
      onClose={onClose}
    />,
  );

const change = async (label: string, value: string): Promise<void> => {
  await userEvent.clear(screen.getByLabelText(label));
  await userEvent.type(screen.getByLabelText(label), value);
};

const fillNewExtra = async (): Promise<void> => {
  await change('Назва українською', ' Ананас ');
  await change('Назва англійською', 'Pineapple');
  await change('Калорії, ккал', '50');
  await change('Ціна, ₴', '30');
};

const submit = (name: string): Promise<void> => userEvent.click(screen.getByRole('button', { name }));

beforeEach(() => {
  vi.clearAllMocks();
  signIn();
});

afterEach(() => removeTokens());

test('creates an extra with trimmed names and numbers', async () => {
  vi.mocked(createExtraIngredient).mockResolvedValue(bacon);
  renderForm();
  expect(screen.getByRole('button', { name: 'Створити' })).toBeDisabled();

  await fillNewExtra();
  await submit('Створити');

  await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
  expect(vi.mocked(createExtraIngredient).mock.calls[0][0]).toEqual({
    nameUa: 'Ананас',
    nameEn: 'Pineapple',
    calories: 50,
    price: 30,
  });
  expect(showSuccessToast).toHaveBeenCalledExactlyOnceWith('Добавку додано');
});

test('updates only the four fields and needs a change first', async () => {
  vi.mocked(updateExtraIngredient).mockResolvedValue(bacon);
  renderForm(bacon);
  expect(screen.getByLabelText('Ціна, ₴')).toHaveValue('45');
  expect(screen.getByRole('button', { name: 'Зберегти' })).toBeDisabled();

  await change('Ціна, ₴', '50');
  await submit('Зберегти');

  await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
  expect(updateExtraIngredient).toHaveBeenCalledExactlyOnceWith(1, {
    nameUa: 'Бекон',
    nameEn: 'Bacon',
    calories: 160,
    price: 50,
  });
  expect(showSuccessToast).toHaveBeenCalledExactlyOnceWith('Зміни збережено');
});

test('shows the errors under their fields and sends nothing', async () => {
  renderForm();

  await change('Ціна, ₴', '-10');
  await submit('Створити');

  expect(await screen.findByText('Введіть назву українською')).toBeInTheDocument();
  expect(screen.getByLabelText('Назва англійською')).toHaveAccessibleDescription('Введіть назву англійською');
  expect(screen.getByLabelText('Калорії, ккал')).toHaveAccessibleDescription('Ціле число від 0');
  expect(screen.getByLabelText('Ціна, ₴')).toHaveAccessibleDescription('Ціле число більше 0');
  expect(createExtraIngredient).not.toHaveBeenCalled();
});

test('does not take a space for zero calories', async () => {
  renderForm(bacon);

  await change('Калорії, ккал', ' ');
  await submit('Зберегти');

  await waitFor(() => expect(screen.getByLabelText('Калорії, ккал')).toHaveAccessibleDescription('Ціле число від 0'));
  expect(updateExtraIngredient).not.toHaveBeenCalled();
});

test('explains a duplicate under the name and keeps what was typed', async () => {
  vi.mocked(createExtraIngredient).mockRejectedValue(createResponseError(400, 'Extra ingredient already exist.'));
  renderForm();

  await fillNewExtra();
  await submit('Створити');

  await waitFor(() =>
    expect(screen.getByLabelText('Назва українською')).toHaveAccessibleDescription('Така добавка вже існує'),
  );
  expect(screen.getByLabelText('Назва українською')).toHaveFocus();
  expect(screen.getByLabelText('Ціна, ₴')).toHaveValue('30');
  expect(showErrorToast).not.toHaveBeenCalled();
  expect(onClose).not.toHaveBeenCalled();
});

test.each([
  [404, 'Цю добавку вже видалено', 1],
  [500, 'Щось пішло не так', 0],
])('explains a %i answer to an update', async (status, text, closeCount) => {
  vi.mocked(updateExtraIngredient).mockRejectedValue(createResponseError(status, 'rejected'));
  renderForm(bacon);

  await change('Ціна, ₴', '50');
  await submit('Зберегти');

  await waitFor(() => expect(showErrorToast).toHaveBeenCalledExactlyOnceWith(text));
  expect(onClose).toHaveBeenCalledTimes(closeCount);
  expect(screen.getByLabelText('Ціна, ₴')).toHaveValue('50');
});

test('locks the form while saving', async () => {
  vi.mocked(updateExtraIngredient).mockReturnValue(new Promise(() => {}));
  renderForm(bacon);

  await change('Ціна, ₴', '50{Enter}');

  expect(await screen.findByRole('button', { name: 'Зберігаємо…' })).toHaveAttribute('aria-disabled', 'true');
  expect(screen.getByRole('button', { name: 'Скасувати' })).toBeDisabled();
  screen.getAllByRole('textbox').forEach((field) => expect(field).toHaveAttribute('readonly'));
});
