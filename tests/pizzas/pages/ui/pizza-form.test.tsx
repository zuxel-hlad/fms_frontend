import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { pepperoni } from '@tests/pizza/fixtures';
import { createResponseError, renderWithProviders } from '@tests/providers';
import { signIn } from '@tests/session';

import type { Pizza } from '@/entities/pizza';
import { createPizza, updatePizza } from '@/entities/pizza/api/pizza-api';
import { PizzaForm } from '@/pages/pizzas/ui/pizza-form';
import { removeTokens } from '@/shared/api';
import { showErrorToast, showSuccessToast } from '@/shared/kit';

vi.mock('@/entities/pizza/api/pizza-api', () => ({ createPizza: vi.fn(), updatePizza: vi.fn() }));

vi.mock('@/shared/kit/toast', () => ({ showErrorToast: vi.fn(), showSuccessToast: vi.fn(), Toaster: vi.fn() }));

const onSaved = vi.fn<() => void>();

const renderForm = (pizza?: Pizza): void =>
  renderWithProviders(
    <PizzaForm
      pizza={pizza}
      onSaved={onSaved}
      onCancel={vi.fn()}
    />,
  );

const change = async (label: string, value: string): Promise<void> => {
  await userEvent.clear(screen.getByLabelText(label));
  await userEvent.type(screen.getByLabelText(label), value);
};

const press = (name: string): Promise<void> => userEvent.click(screen.getByRole('button', { name }));

const fillNewPizza = async (): Promise<void> => {
  await change('Назва українською', ' Діабло ');
  await change('Назва англійською', 'Diablo');
  await change('Калорії, ккал', '1010');
  await change('Ціна, ₴', '239');
  await change('Інгредієнт 1 українською', 'Салямі');
  await change('Інгредієнт 1 англійською', 'Salami');
};

const { ingredients, imgUrl, nameUa, nameEn, calories, price } = pepperoni;

const pepperoniValues = { ingredients, imgUrl, nameUa, nameEn, calories, price };

beforeEach(() => {
  vi.clearAllMocks();
  signIn();
});

afterEach(() => removeTokens());

test('creates a pizza without an image', async () => {
  vi.mocked(createPizza).mockResolvedValue(pepperoni);
  renderForm();
  expect(screen.getByRole('button', { name: 'Створити' })).toBeDisabled();

  await fillNewPizza();
  await press('Створити');

  await waitFor(() => expect(onSaved).toHaveBeenCalledOnce());
  expect(vi.mocked(createPizza).mock.calls[0][0]).toStrictEqual({
    imgUrl: '',
    nameUa: 'Діабло',
    nameEn: 'Diablo',
    calories: 1010,
    price: 239,
    ingredients: [{ nameUa: 'Салямі', nameEn: 'Salami' }],
  });
  expect(showSuccessToast).toHaveBeenCalledExactlyOnceWith('Піцу додано');
});

test('keeps the ids of the old ingredients and sends only the known fields', async () => {
  vi.mocked(updatePizza).mockResolvedValue(pepperoni);
  renderForm(pepperoni);
  expect(screen.getByRole('button', { name: 'Зберегти' })).toBeDisabled();

  await press('Прибрати інгредієнт 1');
  await press('Додати інгредієнт');
  await change('Інгредієнт 2 українською', 'Базилік');
  await change('Інгредієнт 2 англійською', 'Basil');
  await press('Зберегти');

  await waitFor(() => expect(onSaved).toHaveBeenCalledOnce());
  expect(updatePizza).toHaveBeenCalledExactlyOnceWith(1, {
    ...pepperoniValues,
    ingredients: [ingredients[1], { nameUa: 'Базилік', nameEn: 'Basil' }],
  });
  expect(showSuccessToast).toHaveBeenCalledExactlyOnceWith('Зміни збережено');
});

test('clears the image', async () => {
  vi.mocked(updatePizza).mockResolvedValue(pepperoni);
  renderForm(pepperoni);

  await userEvent.clear(screen.getByLabelText('Посилання на зображення'));
  await press('Зберегти');

  await waitFor(() => expect(updatePizza).toHaveBeenCalledExactlyOnceWith(1, { ...pepperoniValues, imgUrl: '' }));
});

test('previews the image only when the link is valid', async () => {
  renderForm();
  await change('Посилання на зображення', 'pizza.png');
  expect(document.querySelector('img')).not.toBeInTheDocument();

  await change('Посилання на зображення', imgUrl);
  expect(document.querySelector('img')).toHaveAttribute('src', imgUrl);
});

test('shows the errors under their fields and sends nothing', async () => {
  renderForm();

  await change('Посилання на зображення', 'pizza.png');
  await press('Створити');

  await waitFor(() =>
    expect(screen.getByLabelText('Посилання на зображення')).toHaveAccessibleDescription(
      'Посилання має починатися з http:// або https://',
    ),
  );
  expect(screen.getByLabelText('Назва українською')).toHaveAccessibleDescription('Введіть назву українською');
  expect(screen.getByLabelText('Ціна, ₴')).toHaveAccessibleDescription('Ціле число більше 0');
  expect(screen.getByLabelText('Інгредієнт 1 англійською')).toHaveAccessibleDescription('Введіть назву англійською');
  expect(createPizza).not.toHaveBeenCalled();
});

test('explains a duplicate under the name and keeps what was typed', async () => {
  vi.mocked(createPizza).mockRejectedValue(createResponseError(409, 'already exist'));
  renderForm();

  await fillNewPizza();
  await press('Створити');

  await waitFor(() =>
    expect(screen.getByLabelText('Назва українською')).toHaveAccessibleDescription('Така піца вже існує'),
  );
  expect(screen.getByLabelText('Ціна, ₴')).toHaveValue('239');
  expect(showErrorToast).not.toHaveBeenCalled();
  expect(onSaved).not.toHaveBeenCalled();
});

test.each([
  [404, 'Цю піцу вже видалено', 1],
  [500, 'Щось пішло не так', 0],
])('explains a %i answer to an update', async (status, text, savedCount) => {
  vi.mocked(updatePizza).mockRejectedValue(createResponseError(status, 'rejected'));
  renderForm(pepperoni);

  await change('Ціна, ₴', '250');
  await press('Зберегти');

  await waitFor(() => expect(showErrorToast).toHaveBeenCalledExactlyOnceWith(text));
  expect(onSaved).toHaveBeenCalledTimes(savedCount);
});
