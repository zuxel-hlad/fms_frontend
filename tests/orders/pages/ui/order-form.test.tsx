import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { andrii, createPagedClients, olena } from '@tests/client/fixtures';
import { bacon, olives } from '@tests/extra-ingredient/fixtures';
import { paidOrder, pendingOrder } from '@tests/order/fixtures';
import { diablo, pepperoni } from '@tests/pizza/fixtures';
import { createResponseError, renderWithProviders } from '@tests/providers';
import { signIn } from '@tests/session';

import type { ExtraIngredient } from '@/entities/extra-ingredient';
import { type Order, OrderStatus, PaymentType } from '@/entities/order';
import { createOrder, updateOrder } from '@/entities/order/api/order-api';
import { OrderForm } from '@/pages/orders/ui/order-form';
import { removeTokens } from '@/shared/api';
import { showErrorToast, showSuccessToast } from '@/shared/kit';

vi.mock('@/entities/order/api/order-api', () => ({ createOrder: vi.fn(), updateOrder: vi.fn() }));

vi.mock('@/entities/client/api/client-api', () => ({
  getClients: vi.fn(() => Promise.resolve(createPagedClients([olena, andrii]))),
}));

vi.mock('@/shared/kit/toast', () => ({ showErrorToast: vi.fn(), showSuccessToast: vi.fn(), Toaster: vi.fn() }));

const onSaved = vi.fn<() => void>();

const choose = async (field: string, option: RegExp): Promise<void> => {
  await userEvent.click(screen.getByRole('combobox', { name: field }));
  await userEvent.click(await screen.findByRole('option', { name: option }));
};

const submit = (): Promise<void> => userEvent.click(screen.getByRole('button', { name: 'Створити' }));

const fillGuestOrder = async (): Promise<void> => {
  await userEvent.type(screen.getByLabelText('Ім’я'), 'Гість');
  await userEvent.type(screen.getByLabelText('Телефон'), '+380 67 123-45-67');
  await choose('Піца 1', /Пепероні/);
};

const renderForm = (extraIngredients: ExtraIngredient[] = [bacon, olives]): void =>
  renderWithProviders(
    <OrderForm
      pizzas={[pepperoni, diablo]}
      extraIngredients={extraIngredients}
      onSaved={onSaved}
      onCancel={vi.fn()}
    />,
  );

beforeEach(() => {
  vi.clearAllMocks();
  signIn();
  vi.mocked(createOrder).mockResolvedValue(paidOrder);
  vi.mocked(updateOrder).mockResolvedValue(paidOrder);
});

afterEach(() => removeTokens());

test('creates an order of a chosen client with several pizzas', async () => {
  renderForm();
  await choose('Клієнт', /Олена/);
  expect(screen.getByLabelText('Ім’я')).toHaveValue('Олена');
  expect(screen.getByLabelText('Телефон')).toHaveValue(olena.phone);

  await choose('Піца 1', /Пепероні/);
  await userEvent.click(screen.getByRole('checkbox', { name: 'Оливки' }));
  await userEvent.click(screen.getByRole('radio', { name: 'Сирний' }));
  await userEvent.click(screen.getByRole('radio', { name: 'Онлайн' }));
  await userEvent.click(screen.getByRole('button', { name: 'Додати піцу' }));
  await choose('Піца 2', /Діабло/);
  await userEvent.clear(screen.getAllByLabelText('Кількість')[1]);
  await userEvent.type(screen.getAllByLabelText('Кількість')[1], '3');
  await submit();

  await waitFor(() => expect(onSaved).toHaveBeenCalledOnce());
  expect(createOrder).toHaveBeenCalledExactlyOnceWith({
    status: 'PENDING',
    userId: olena.id,
    username: 'Олена',
    primaryPhone: olena.phone,
    paymentType: 'ONLINE_PAYMENT',
    comment: '',
    pizzas: [
      { pizzaId: 1, count: 1, extraIngredientsIds: [2], cheeseStuffedCrust: true, sausageStuffedCrust: false },
      { pizzaId: 2, count: 3, extraIngredientsIds: [], cheeseStuffedCrust: false, sausageStuffedCrust: false },
    ],
  });
  expect(showSuccessToast).toHaveBeenCalledExactlyOnceWith('Замовлення створено');
});

test('creates an order of a guest after the chosen client is cleared', async () => {
  renderForm();
  await choose('Клієнт', /Андрій/);
  expect(screen.getByLabelText('Телефон')).toHaveValue('');
  await userEvent.click(screen.getByRole('button', { name: 'Очистити поле «Клієнт»' }));
  await userEvent.clear(screen.getByLabelText('Ім’я'));
  await fillGuestOrder();
  await submit();

  await waitFor(() => expect(createOrder).toHaveBeenCalledOnce());
  expect(vi.mocked(createOrder).mock.calls[0][0].userId).toBeUndefined();
});

test('keeps the other pizzas intact when one is removed, and always leaves one', async () => {
  renderForm();
  expect(screen.queryByRole('button', { name: /^Прибрати піцу/ })).not.toBeInTheDocument();
  await fillGuestOrder();
  await userEvent.click(screen.getByRole('button', { name: 'Додати піцу' }));
  await choose('Піца 2', /Діабло/);
  await userEvent.click(screen.getAllByRole('checkbox', { name: 'Бекон' })[1]);
  await userEvent.click(screen.getAllByRole('radio', { name: 'Ковбасний' })[1]);

  await userEvent.click(screen.getByRole('button', { name: 'Прибрати піцу 1' }));
  expect(screen.getByRole('button', { name: 'Додати піцу' })).toHaveFocus();
  expect(screen.getByRole('combobox', { name: 'Піца 1' })).toHaveValue('Діабло');
  await submit();

  await waitFor(() => expect(createOrder).toHaveBeenCalledOnce());
  expect(vi.mocked(createOrder).mock.calls[0][0].pizzas).toEqual([
    { pizzaId: 2, count: 1, extraIngredientsIds: [1], cheeseStuffedCrust: false, sausageStuffedCrust: true },
  ]);
});

test('shows the errors under their fields and sends nothing', async () => {
  renderForm();
  await submit();

  await waitFor(() => expect(screen.getByLabelText('Ім’я')).toHaveAccessibleDescription('Введіть ім’я'));
  expect(screen.getByLabelText('Телефон')).toHaveAccessibleDescription('Введіть телефон');
  expect(screen.getByRole('combobox', { name: 'Піца 1' })).toHaveAccessibleDescription('Виберіть піцу');
  expect(createOrder).not.toHaveBeenCalled();
});

test('explains a rejected phone under the field', async () => {
  renderForm();
  vi.mocked(createOrder).mockRejectedValue(createResponseError(400, ['primaryPhone must be a valid phone number']));
  await fillGuestOrder();
  await submit();

  await waitFor(() => expect(screen.getByLabelText('Телефон')).toHaveAccessibleDescription('Некоректний телефон'));
  expect(showErrorToast).not.toHaveBeenCalled();
});

test.each([
  [400, 'Pizza 1 not found', /вже видалено/],
  [404, 'User not found', /вже видалено/],
  [500, 'Internal server error', /Щось пішло не так/],
])('keeps the form open after a %i answer "%s"', async (status, message, text) => {
  renderForm();
  vi.mocked(createOrder).mockRejectedValue(createResponseError(status, message));
  await fillGuestOrder();
  await submit();

  await waitFor(() => expect(showErrorToast).toHaveBeenCalledExactlyOnceWith(expect.stringMatching(text)));
  expect(onSaved).not.toHaveBeenCalled();
  expect(within(screen.getByRole('group', { name: 'Піци' })).getByRole('combobox')).toHaveValue('Пепероні');
});

test('sends the only extra of the menu for every pizza as a list', async () => {
  renderForm([bacon]);
  await fillGuestOrder();
  await userEvent.click(screen.getByRole('button', { name: 'Додати піцу' }));
  await choose('Піца 2', /Діабло/);
  await userEvent.click(screen.getByRole('button', { name: 'Додати піцу' }));
  await choose('Піца 3', /Діабло/);
  const extras = screen.getAllByRole('checkbox', { name: 'Бекон' });
  await userEvent.click(extras[1]);
  await userEvent.dblClick(extras[2]);
  await submit();

  await waitFor(() => expect(createOrder).toHaveBeenCalledOnce());
  const { pizzas } = vi.mocked(createOrder).mock.calls[0][0];
  expect(pizzas.map(({ extraIngredientsIds }) => extraIngredientsIds)).toEqual([[], [1], []]);
});

const editedOrder: Order = {
  ...pendingOrder,
  pizzas: [
    { pizzaId: 1, count: 2, extraIngredientsIds: [1], cheeseStuffedCrust: true, sausageStuffedCrust: false },
    { pizzaId: 2, count: 1, extraIngredientsIds: [], cheeseStuffedCrust: false, sausageStuffedCrust: false },
  ],
};

const renderEditForm = (order: Order, extraIngredients: ExtraIngredient[] = [bacon, olives]): void =>
  renderWithProviders(
    <OrderForm
      order={order}
      pizzas={[pepperoni, diablo]}
      extraIngredients={extraIngredients}
      onSaved={onSaved}
      onCancel={vi.fn()}
    />,
  );

const getSaveButton = (): HTMLElement => screen.getByRole('button', { name: 'Зберегти' });

const changePhone = async (): Promise<void> => {
  await userEvent.clear(screen.getByLabelText('Телефон'));
  await userEvent.type(screen.getByLabelText('Телефон'), '+380501112233');
};

test('shows the order without the client field and sends only the changed phone', async () => {
  renderEditForm(editedOrder);
  expect(screen.queryByRole('combobox', { name: 'Клієнт' })).not.toBeInTheDocument();
  expect(screen.getByLabelText('Ім’я')).toHaveValue(editedOrder.username);
  expect(screen.getByRole('combobox', { name: 'Піца 2' })).toHaveValue('Діабло');
  expect(screen.getAllByRole('checkbox', { name: 'Бекон' })[0]).toBeChecked();
  expect(screen.getAllByRole('radio', { name: 'Сирний' })[0]).toBeChecked();
  expect(getSaveButton()).toBeDisabled();

  await changePhone();
  await userEvent.click(getSaveButton());

  await waitFor(() => expect(onSaved).toHaveBeenCalledOnce());
  expect(updateOrder).toHaveBeenCalledExactlyOnceWith(editedOrder.id, {
    primaryPhone: '+380501112233',
    expectedUpdatedAt: editedOrder.updatedAt,
  });
  expect(showSuccessToast).toHaveBeenCalledExactlyOnceWith('Зміни збережено');
  expect(createOrder).not.toHaveBeenCalled();
});

test.each([[[bacon, olives]], [[bacon]]])(
  'sends the whole list when a pizza is changed %#',
  async (extraIngredients) => {
    renderEditForm(editedOrder, extraIngredients);
    await userEvent.click(screen.getAllByRole('checkbox', { name: 'Бекон' })[1]);
    await userEvent.click(getSaveButton());

    await waitFor(() => expect(updateOrder).toHaveBeenCalledOnce());
    expect(updateOrder).toHaveBeenCalledWith(editedOrder.id, {
      pizzas: [editedOrder.pizzas[0], { ...editedOrder.pizzas[1], extraIngredientsIds: [1] }],
      expectedUpdatedAt: editedOrder.updatedAt,
    });
  },
);

test('does not send the pizzas when an added one is removed again', async () => {
  renderEditForm(editedOrder);
  await userEvent.click(screen.getByRole('button', { name: 'Додати піцу' }));
  await userEvent.click(screen.getByRole('button', { name: 'Прибрати піцу 3' }));
  await userEvent.type(screen.getByLabelText('Коментар'), 'Дзвонити');
  await userEvent.click(getSaveButton());

  await waitFor(() =>
    expect(updateOrder).toHaveBeenCalledExactlyOnceWith(editedOrder.id, {
      comment: 'Дзвонити',
      expectedUpdatedAt: editedOrder.updatedAt,
    }),
  );
});

test('sends nothing when the typed text changes nothing', async () => {
  renderEditForm(editedOrder);
  await userEvent.type(screen.getByLabelText('Коментар'), ' ');
  await userEvent.click(getSaveButton());

  await waitFor(() => expect(onSaved).toHaveBeenCalledOnce());
  expect(updateOrder).not.toHaveBeenCalled();
});

test.each([OrderStatus.PAID, OrderStatus.DONE, OrderStatus.CANCELED])(
  'locks the pizzas of a %s order but saves its contacts',
  async (status) => {
    renderEditForm({ ...editedOrder, status });
    expect(screen.getByText('Склад можна змінити, лише поки замовлення очікує')).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Піца 1' })).toBeDisabled();
    expect(screen.getAllByRole('checkbox', { name: 'Бекон' })[0]).toBeDisabled();
    expect(screen.queryByRole('button', { name: /піцу/ })).not.toBeInTheDocument();

    await changePhone();
    await userEvent.click(getSaveButton());

    await waitFor(() =>
      expect(updateOrder).toHaveBeenCalledExactlyOnceWith(editedOrder.id, {
        primaryPhone: '+380501112233',
        expectedUpdatedAt: editedOrder.updatedAt,
      }),
    );
  },
);

test('does not let a paid bonus order change its payment type', () => {
  renderEditForm({ ...paidOrder, paymentType: PaymentType.BONUS });

  expect(screen.getByRole('radio', { name: 'Бонуси' })).toBeChecked();
  expect(screen.queryByRole('radio', { name: 'Готівка' })).not.toBeInTheDocument();
});

test('offers the bonus payment only for an order that has it', () => {
  renderEditForm({ ...editedOrder, paymentType: PaymentType.BONUS });

  expect(screen.getByRole('radio', { name: 'Бонуси' })).toBeChecked();
});

test.each([
  [404, 'Order not found', 'Цього замовлення вже немає', 1],
  [409, 'Order has been changed', 'Замовлення вже змінив хтось інший. Перевірте його ще раз', 1],
])('explains a %i answer "%s" to an edit', async (status, message, text, finishCount) => {
  renderEditForm(editedOrder);
  vi.mocked(updateOrder).mockRejectedValue(createResponseError(status, message));
  await userEvent.click(screen.getAllByRole('checkbox', { name: 'Оливки' })[0]);
  await userEvent.click(getSaveButton());

  await waitFor(() => expect(showErrorToast).toHaveBeenCalledExactlyOnceWith(text));
  expect(updateOrder).toHaveBeenCalledOnce();
  expect(onSaved).toHaveBeenCalledTimes(finishCount);
});

test('warns that extras which left the menu will leave the order too', () => {
  renderEditForm(editedOrder, [olives]);

  expect(screen.getByText(/Деяких добавок уже немає в меню/)).toBeInTheDocument();
});

test('does not warn when every extra is on the menu', () => {
  renderEditForm(editedOrder);

  expect(screen.queryByText(/Деяких добавок уже немає в меню/)).not.toBeInTheDocument();
});

test.each([
  [PaymentType.ONLINE, 'Готівка', 'Онлайн', /спишеться 100 бонусів/],
  [PaymentType.CASH, 'Онлайн', 'Готівка', /отримає 100 бонусів/],
])('warns that a paid %s order changes the bonuses with its payment type', async (paymentType, next, initial, text) => {
  renderEditForm({ ...editedOrder, status: OrderStatus.PAID, paymentType });
  expect(screen.queryByRole('note')).not.toBeInTheDocument();

  await userEvent.click(screen.getByRole('radio', { name: next }));
  expect(screen.getByRole('note')).toHaveTextContent(text);

  await userEvent.click(screen.getByRole('radio', { name: initial }));
  expect(screen.queryByRole('note')).not.toBeInTheDocument();
});

test('does not mention bonuses in a paid order of a guest', async () => {
  renderEditForm({ ...editedOrder, status: OrderStatus.PAID, paymentType: PaymentType.ONLINE, userId: null });

  await userEvent.click(screen.getByRole('radio', { name: 'Готівка' }));

  expect(screen.queryByRole('note')).not.toBeInTheDocument();
});
