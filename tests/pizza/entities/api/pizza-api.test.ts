import { pepperoni } from '@tests/pizza/fixtures';

import { createPizza, deletePizza, getPizzas, updatePizza } from '@/entities/pizza/api/pizza-api';
import { SortDirection } from '@/entities/pizza/model/types';
import { apiRequest, interceptedApiRequest } from '@/shared/api';

vi.mock('@/shared/api', () => ({ apiRequest: vi.fn(), interceptedApiRequest: vi.fn() }));

test('loads a page of the list without a token', async () => {
  const params = { page: 2, pageSize: 8, price: SortDirection.ASC };
  await getPizzas(params);

  expect(apiRequest).toHaveBeenCalledWith({ method: 'GET', url: '/pizza', params });
});

test('creates, updates and deletes with a token', async () => {
  await createPizza(pepperoni);
  expect(interceptedApiRequest).toHaveBeenLastCalledWith({ method: 'POST', url: '/pizza/create', data: pepperoni });

  await updatePizza(7, pepperoni);
  expect(interceptedApiRequest).toHaveBeenLastCalledWith({ method: 'PUT', url: '/pizza/update/7', data: pepperoni });

  await deletePizza(7);
  expect(interceptedApiRequest).toHaveBeenLastCalledWith({ method: 'DELETE', url: '/pizza/delete/7' });
});
