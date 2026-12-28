import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createPagedClients, olena } from '@tests/client/fixtures';
import { createPagedOrders, paidOrder, pendingOrder } from '@tests/order/fixtures';
import { createPagedPizzas, pepperoni } from '@tests/pizza/fixtures';
import { createResponseError, renderWithProviders } from '@tests/providers';
import { signIn } from '@tests/session';

import { type Order, OrderStatus, PaymentType } from '@/entities/order';
import { createOrder, getOrders, updateOrder } from '@/entities/order/api/order-api';
import type { OrderListParams } from '@/entities/order/model/types';
import { OrdersSection } from '@/pages/orders/ui/orders-section';
import { type PagedData, removeTokens } from '@/shared/api';
import { showErrorToast, showSuccessToast } from '@/shared/kit';

vi.mock('@/entities/order/api/order-api', () => ({
  createOrder: vi.fn(),
  getOrders: vi.fn(),
  updateOrder: vi.fn(),
}));

vi.mock('@/entities/pizza/api/pizza-api', () => ({
  getPizzas: vi.fn(() => Promise.resolve(createPagedPizzas([pepperoni]))),
}));

vi.mock('@/entities/extra-ingredient/api/extra-ingredient-api', () => ({
  getExtraIngredients: vi.fn(() => Promise.resolve([])),
}));

vi.mock('@/entities/client/api/client-api', () => ({
  getClients: vi.fn(() => Promise.resolve(createPagedClients([olena]))),
}));

vi.mock('@/shared/kit/toast', () => ({ showErrorToast: vi.fn(), showSuccessToast: vi.fn(), Toaster: vi.fn() }));

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(getOrders).mockReset();
});

const lastRequest = (): OrderListParams | undefined => vi.mocked(getOrders).mock.lastCall?.[0];

const findRow = (name: RegExp): Promise<HTMLElement> => screen.findByRole('row', { name });

test('shows the loading, then the list with its range', async () => {
  vi.mocked(getOrders).mockResolvedValue(createPagedOrders([paidOrder, pendingOrder]));
  renderWithProviders(<OrdersSection />);

  expect(screen.getByRole('status', { name: 'Завантаження' })).toBeInTheDocument();
  expect(await findRow(/10428/)).toBeInTheDocument();
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
  expect(screen.getByText(/1–2 з 2/)).toBeInTheDocument();
});

test('offers to load the list again after a failure', async () => {
  vi.mocked(getOrders)
    .mockRejectedValueOnce(new Error('offline'))
    .mockResolvedValue(createPagedOrders([paidOrder]));
  renderWithProviders(<OrdersSection />);

  expect(await screen.findByRole('heading', { name: 'Не вдалося завантажити замовлення' })).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'Спробувати ще раз' }));

  expect(await findRow(/10428/)).toBeInTheDocument();
});

test('says that there are no orders yet and hides the filters', async () => {
  vi.mocked(getOrders).mockResolvedValue(createPagedOrders([]));
  renderWithProviders(<OrdersSection />);

  expect(await screen.findByRole('heading', { name: 'Замовлень ще немає' })).toBeInTheDocument();
  expect(screen.queryByRole('search')).not.toBeInTheDocument();
});

test('opens the next page with the same filters and dims the list until it is loaded', async () => {
  let showNextPage: (nextPage: PagedData<Order>) => void = () => {};
  const nextPage = new Promise<PagedData<Order>>((resolve) => {
    showNextPage = resolve;
  });
  vi.mocked(getOrders)
    .mockResolvedValueOnce(createPagedOrders([paidOrder], 1, 9))
    .mockReturnValueOnce(nextPage);
  renderWithProviders(<OrdersSection />, '/orders?search=а&status=PAID');

  await userEvent.click(await screen.findByRole('link', { name: 'Наступна сторінка' }));

  expect(lastRequest()).toEqual({ search: 'а', status: 'PAID', page: 2, pageSize: 8 });
  expect(screen.getByRole('table')).toHaveAttribute('aria-busy', 'true');
  showNextPage(createPagedOrders([pendingOrder], 2, 9));
  expect(await findRow(/10427/)).toBeInTheDocument();
  expect(screen.getByRole('table')).toHaveAttribute('aria-busy', 'false');
});

test('opens the last page instead of a missing one', async () => {
  vi.mocked(getOrders).mockImplementation(({ page }) =>
    Promise.resolve(createPagedOrders(page === 2 ? [pendingOrder] : [], page, 9)),
  );
  renderWithProviders(<OrdersSection />, '/orders?page=99');

  expect(await findRow(/10427/)).toBeInTheDocument();
  expect(screen.getByRole('link', { current: 'page' })).toHaveTextContent('2');
});

test('shows all orders again after an empty search is reset', async () => {
  vi.mocked(getOrders).mockImplementation(({ search }) =>
    Promise.resolve(createPagedOrders(search ? [] : [paidOrder])),
  );
  renderWithProviders(<OrdersSection />, '/orders?search=суші');
  const heading = await screen.findByRole('heading', { name: 'Нічого не знайдено' });

  await userEvent.click(within(heading.closest('section') as HTMLElement).getByRole('button', { name: 'Скинути' }));

  expect(getAddButton()).toHaveFocus();
  expect(await findRow(/10428/)).toBeInTheDocument();
  expect(screen.getByRole('searchbox', { name: 'Пошук' })).toHaveValue('');
});

const getAddButton = (): HTMLElement => screen.getByRole('button', { name: 'Створити замовлення' });

const chooseStatus = async (id: number, status: string): Promise<void> => {
  await userEvent.click(await screen.findByRole('button', { name: `Дії із замовленням ${id}` }));
  await userEvent.click(await screen.findByRole('menuitemradio', { name: status }));
};

const confirmPayment = (): Promise<void> => userEvent.click(screen.getByRole('button', { name: 'Підтвердити оплату' }));

const confirmStatus = (): Promise<void> => userEvent.click(screen.getByRole('button', { name: 'Змінити статус' }));

test('changes the status and keeps the focus on the page when the order leaves the list', async () => {
  vi.mocked(getOrders)
    .mockResolvedValueOnce(createPagedOrders([paidOrder, pendingOrder]))
    .mockResolvedValue(createPagedOrders([pendingOrder]));
  vi.mocked(updateOrder).mockResolvedValue({ ...paidOrder, status: OrderStatus.DONE });
  renderWithProviders(<OrdersSection />);

  await chooseStatus(10428, 'Виконано');

  await waitFor(() => expect(screen.queryByRole('row', { name: /10428/ })).not.toBeInTheDocument());
  expect(updateOrder).toHaveBeenCalledExactlyOnceWith(10428, {
    status: OrderStatus.DONE,
    expectedUpdatedAt: paidOrder.updatedAt,
  });
  expect(showSuccessToast).toHaveBeenCalledExactlyOnceWith('Статус замовлення змінено');
  expect(getAddButton()).toHaveFocus();
});

test('offers another status only after the previous change is saved', async () => {
  let finishChange: (order: Order) => void = () => {};
  const savedOrder = new Promise<Order>((resolve) => {
    finishChange = resolve;
  });
  const paidCashOrder = { ...pendingOrder, status: OrderStatus.PAID };
  const orderAfterChange = { ...pendingOrder, status: OrderStatus.DONE, updatedAt: '2026-10-11T08:00:00.123Z' };
  vi.mocked(getOrders)
    .mockResolvedValueOnce(createPagedOrders([paidCashOrder]))
    .mockResolvedValue(createPagedOrders([orderAfterChange]));
  vi.mocked(updateOrder).mockReturnValueOnce(savedOrder);
  renderWithProviders(<OrdersSection />);
  await chooseStatus(10427, 'Виконано');

  await userEvent.click(screen.getByRole('button', { name: 'Дії із замовленням 10427' }));
  const pendingStatus = await screen.findByRole('menuitemradio', { name: 'Очікує' });
  expect(pendingStatus).toHaveAttribute('aria-disabled', 'true');
  expect(screen.getByRole('menuitem', { name: 'Редагувати' })).toHaveAttribute('aria-disabled', 'true');

  finishChange(orderAfterChange);
  await waitFor(() => expect(pendingStatus).not.toHaveAttribute('aria-disabled', 'true'));
  vi.mocked(updateOrder).mockResolvedValueOnce(pendingOrder);
  await userEvent.click(pendingStatus);
  expect(updateOrder).toHaveBeenLastCalledWith(10427, {
    status: OrderStatus.PENDING,
    expectedUpdatedAt: orderAfterChange.updatedAt,
  });
});

test('keeps the focus on the page when the changed order turns out to be deleted', async () => {
  vi.mocked(getOrders)
    .mockResolvedValueOnce(createPagedOrders([paidOrder, pendingOrder]))
    .mockResolvedValue(createPagedOrders([pendingOrder]));
  vi.mocked(updateOrder).mockRejectedValue(createResponseError(404, 'Order not found'));
  renderWithProviders(<OrdersSection />);

  await chooseStatus(10428, 'Виконано');

  await waitFor(() => expect(screen.queryByRole('row', { name: /10428/ })).not.toBeInTheDocument());
  expect(getAddButton()).toHaveFocus();
});

test('does not move the focus when the list is updated after a failed status change', async () => {
  signIn();
  vi.mocked(getOrders)
    .mockResolvedValueOnce(createPagedOrders([paidOrder]))
    .mockResolvedValue(createPagedOrders([paidOrder, pendingOrder]));
  vi.mocked(updateOrder).mockRejectedValue(createResponseError(500, 'Internal server error'));
  renderWithProviders(<OrdersSection />);
  await chooseStatus(10428, 'Виконано');
  await waitFor(() => expect(showErrorToast).toHaveBeenCalledOnce());

  await userEvent.click(document.body);
  window.dispatchEvent(new Event('visibilitychange'));

  expect(await findRow(/10427/)).toBeInTheDocument();
  expect(getAddButton()).not.toHaveFocus();
  removeTokens();
});

test.each([
  [404, 'Order not found', 'Цього замовлення вже немає', 2, 0],
  [409, 'Order has been changed', 'Замовлення вже змінив хтось інший. Перевірте його ще раз', 2, 0],
  [400, 'Payment failed. Not enough bonuses', 'У клієнта недостатньо бонусів, щоб оплатити це замовлення', 1, 1],
  [500, 'Internal server error', 'Щось пішло не так', 1, 1],
])('explains a %i answer "%s" to a status change', async (status, message, text, requestCount, dialogCount) => {
  signIn();
  vi.mocked(getOrders).mockResolvedValue(createPagedOrders([paidOrder]));
  vi.mocked(updateOrder).mockRejectedValue(createResponseError(status, message));
  renderWithProviders(<OrdersSection />);

  await chooseStatus(10428, 'Скасовано');
  await confirmStatus();

  await waitFor(() => expect(showErrorToast).toHaveBeenCalledExactlyOnceWith(text));
  await waitFor(() => expect(screen.queryAllByRole('alertdialog')).toHaveLength(dialogCount));
  expect(getOrders).toHaveBeenCalledTimes(requestCount);
  expect(updateOrder).toHaveBeenCalledOnce();
  removeTokens();
});

test('confirms the payment with the corrected type in one request', async () => {
  const onlineOrder = { ...pendingOrder, paymentType: PaymentType.ONLINE };
  vi.mocked(getOrders).mockResolvedValue(createPagedOrders([onlineOrder]));
  vi.mocked(updateOrder).mockResolvedValue({ ...pendingOrder, status: OrderStatus.PAID });
  renderWithProviders(<OrdersSection />);

  await chooseStatus(10427, 'Оплачено');
  expect(await screen.findByRole('dialog', { name: 'Оплата замовлення 10427' })).toBeInTheDocument();
  expect(updateOrder).not.toHaveBeenCalled();
  await userEvent.click(screen.getByRole('radio', { name: 'Готівка' }));
  await confirmPayment();

  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  expect(updateOrder).toHaveBeenCalledExactlyOnceWith(10427, {
    status: OrderStatus.PAID,
    paymentType: PaymentType.CASH,
    expectedUpdatedAt: pendingOrder.updatedAt,
  });
  expect(screen.getByRole('button', { name: 'Дії із замовленням 10427' })).toHaveFocus();
});

test('keeps the payment open when the client lacks bonuses', async () => {
  vi.mocked(getOrders).mockResolvedValue(createPagedOrders([{ ...pendingOrder, paymentType: PaymentType.BONUS }]));
  vi.mocked(updateOrder).mockRejectedValue(createResponseError(400, 'Payment failed. Not enough bonuses'));
  renderWithProviders(<OrdersSection />);

  await chooseStatus(10427, 'Виконано');
  await confirmPayment();

  await waitFor(() =>
    expect(showErrorToast).toHaveBeenCalledExactlyOnceWith('У клієнта недостатньо бонусів, щоб оплатити це замовлення'),
  );
  expect(screen.getByRole('dialog', { name: 'Оплата замовлення 10427' })).toBeInTheDocument();
});

test('sends nothing when the loss of bonuses is not confirmed', async () => {
  vi.mocked(getOrders).mockResolvedValue(createPagedOrders([paidOrder]));
  renderWithProviders(<OrdersSection />);

  await chooseStatus(10428, 'Скасовано');
  expect(await screen.findByRole('alertdialog')).toHaveAccessibleDescription(/спишеться 100 бонусів/);
  await userEvent.click(screen.getByRole('button', { name: 'Скасувати' }));

  await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
  expect(updateOrder).not.toHaveBeenCalled();
});

test('cancels a paid order of a guest at once', async () => {
  vi.mocked(getOrders).mockResolvedValue(createPagedOrders([{ ...paidOrder, userId: null }]));
  vi.mocked(updateOrder).mockResolvedValue(paidOrder);
  renderWithProviders(<OrdersSection />);

  await chooseStatus(10428, 'Скасовано');

  await waitFor(() => expect(updateOrder).toHaveBeenCalledOnce());
  expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
});

const createNewOrder = async (): Promise<void> => {
  await userEvent.click(getAddButton());
  await userEvent.click(await screen.findByRole('combobox', { name: 'Клієнт' }));
  await userEvent.click(await screen.findByRole('option', { name: /Олена/ }));
  await userEvent.click(screen.getByRole('combobox', { name: 'Піца 1' }));
  await userEvent.click(await screen.findByRole('option', { name: 'Пепероні' }));
  await userEvent.click(screen.getByRole('button', { name: 'Створити' }));
};

test('creates the first order and returns the focus to the button above the list', async () => {
  vi.mocked(getOrders)
    .mockResolvedValueOnce(createPagedOrders([]))
    .mockResolvedValue(createPagedOrders([paidOrder]));
  vi.mocked(createOrder).mockResolvedValue(paidOrder);
  renderWithProviders(<OrdersSection />);

  await screen.findByRole('heading', { name: 'Замовлень ще немає' });
  await createNewOrder();

  expect(await findRow(/10428/)).toBeInTheDocument();
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  expect(getAddButton()).toHaveFocus();
});

test('shows a new order even when the filters would hide it', async () => {
  vi.mocked(getOrders).mockResolvedValue(createPagedOrders([paidOrder]));
  vi.mocked(createOrder).mockResolvedValue(pendingOrder);
  renderWithProviders(<OrdersSection />, '/orders?status=PAID&page=1');

  await findRow(/10428/);
  await createNewOrder();

  await waitFor(() => expect(lastRequest()).toEqual({ page: 1, pageSize: 8 }));
});

const editPhone = async (): Promise<void> => {
  await userEvent.click(await screen.findByRole('button', { name: 'Дії із замовленням 10428' }));
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Редагувати' }));
  expect(await screen.findByRole('dialog', { name: 'Редагування · замовлення 10428' })).toBeInTheDocument();
  await userEvent.clear(await screen.findByLabelText('Телефон'));
  await userEvent.type(screen.getByLabelText('Телефон'), '+380501112233');
  await userEvent.click(screen.getByRole('button', { name: 'Зберегти' }));
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
};

test('edits an order, keeps the filters and returns the focus to its menu', async () => {
  vi.mocked(getOrders).mockResolvedValue(createPagedOrders([paidOrder]));
  vi.mocked(updateOrder).mockResolvedValue(paidOrder);
  renderWithProviders(<OrdersSection />, '/orders?status=PAID');

  await editPhone();

  expect(updateOrder).toHaveBeenCalledExactlyOnceWith(10428, {
    primaryPhone: '+380501112233',
    expectedUpdatedAt: paidOrder.updatedAt,
  });
  expect(lastRequest()).toEqual({ status: 'PAID', page: 1, pageSize: 8 });
  expect(screen.getByRole('button', { name: 'Дії із замовленням 10428' })).toHaveFocus();
});

test('moves the focus to the add button when the edited order leaves the list', async () => {
  vi.mocked(getOrders)
    .mockResolvedValueOnce(createPagedOrders([paidOrder, pendingOrder]))
    .mockResolvedValue(createPagedOrders([pendingOrder]));
  vi.mocked(updateOrder).mockResolvedValue(paidOrder);
  renderWithProviders(<OrdersSection />);

  await editPhone();

  expect(getAddButton()).toHaveFocus();
});

test('reloads the list and locks the pizzas when the order was paid meanwhile', async () => {
  const paidMeanwhile = { ...pendingOrder, id: 10428, status: OrderStatus.PAID };
  vi.mocked(getOrders)
    .mockResolvedValueOnce(createPagedOrders([{ ...pendingOrder, id: 10428 }]))
    .mockResolvedValue(createPagedOrders([paidMeanwhile]));
  vi.mocked(updateOrder).mockRejectedValue(createResponseError(409, 'Order has been changed'));
  renderWithProviders(<OrdersSection />);

  await editPhone();
  await userEvent.click(screen.getByRole('button', { name: 'Дії із замовленням 10428' }));
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Редагувати' }));

  expect(await screen.findByRole('combobox', { name: 'Піца 1' })).toBeDisabled();
});

test('sends the date of the opened order even if the list was updated, and the new date next time', async () => {
  const changedOrder = { ...paidOrder, updatedAt: '2026-10-11T08:00:00.123Z' };
  vi.mocked(getOrders)
    .mockResolvedValueOnce(createPagedOrders([paidOrder]))
    .mockResolvedValue(createPagedOrders([changedOrder, pendingOrder]));
  vi.mocked(updateOrder).mockResolvedValue(changedOrder);
  renderWithProviders(<OrdersSection />);
  await userEvent.click(await screen.findByRole('button', { name: 'Дії із замовленням 10428' }));
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Редагувати' }));
  await userEvent.type(await screen.findByLabelText('Коментар'), 'Дзвонити');

  window.dispatchEvent(new Event('visibilitychange'));
  expect(await screen.findByText('10427')).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'Зберегти' }));
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  expect(vi.mocked(updateOrder).mock.lastCall?.[1].expectedUpdatedAt).toBe(paidOrder.updatedAt);

  await editPhone();
  expect(vi.mocked(updateOrder).mock.lastCall?.[1].expectedUpdatedAt).toBe(changedOrder.updatedAt);
});
