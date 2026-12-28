import { createOrder, getOrders, updateOrder } from '@/entities/order/api/order-api';
import { OrderStatus, PaymentType } from '@/entities/order/model/types';
import { interceptedApiRequest } from '@/shared/api';

vi.mock('@/shared/api', () => ({ interceptedApiRequest: vi.fn() }));

test('loads a page of the list with a token', async () => {
  const params = { page: 2, pageSize: 8, search: 'олена' };
  await getOrders(params);

  expect(interceptedApiRequest).toHaveBeenCalledWith({ method: 'GET', url: '/order/list', params });
});

test('sends only the given changes', async () => {
  await updateOrder(7, { status: OrderStatus.DONE });

  expect(interceptedApiRequest).toHaveBeenLastCalledWith({
    method: 'PUT',
    url: '/order/update/7',
    data: { status: 'DONE' },
  });
});

test('creates an order with a token', async () => {
  const data = {
    status: OrderStatus.PENDING,
    username: 'Олена',
    primaryPhone: '+380671234567',
    paymentType: PaymentType.CASH,
    comment: '',
    pizzas: [],
  };
  await createOrder(data);

  expect(interceptedApiRequest).toHaveBeenLastCalledWith({ method: 'POST', url: '/order/create', data });
});
