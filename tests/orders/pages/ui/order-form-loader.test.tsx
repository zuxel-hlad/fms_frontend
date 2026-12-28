import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createPagedClients } from '@tests/client/fixtures';
import { bacon } from '@tests/extra-ingredient/fixtures';
import { pendingOrder } from '@tests/order/fixtures';
import { createPagedPizzas, pepperoni } from '@tests/pizza/fixtures';
import { renderWithProviders } from '@tests/providers';

import { getExtraIngredients } from '@/entities/extra-ingredient/api/extra-ingredient-api';
import { EXTRA_INGREDIENTS_QUERY_KEY } from '@/entities/extra-ingredient/hooks/use-extra-ingredients';
import { getPizzas } from '@/entities/pizza/api/pizza-api';
import { OrderFormLoader } from '@/pages/orders/ui/order-form-loader';

vi.mock('@/entities/pizza/api/pizza-api', () => ({ getPizzas: vi.fn() }));

vi.mock('@/entities/extra-ingredient/api/extra-ingredient-api', () => ({
  getExtraIngredients: vi.fn(() => Promise.resolve([bacon])),
}));

vi.mock('@/entities/client/api/client-api', () => ({
  getClients: vi.fn(() => Promise.resolve(createPagedClients([]))),
}));

test('waits for the whole menu and offers to load it again after a failure', async () => {
  vi.mocked(getPizzas)
    .mockRejectedValueOnce(new Error('offline'))
    .mockResolvedValue(createPagedPizzas([pepperoni]));
  renderWithProviders(
    <OrderFormLoader
      onSaved={vi.fn()}
      onCancel={vi.fn()}
    />,
  );

  expect(screen.getByRole('status', { name: 'Завантаження' })).toBeInTheDocument();
  expect(await screen.findByRole('alert')).toHaveTextContent('Не вдалося завантажити меню');
  await userEvent.click(screen.getByRole('button', { name: 'Спробувати ще раз' }));

  expect(await screen.findByRole('combobox', { name: 'Піца 1' })).toBeInTheDocument();
  expect(getPizzas).toHaveBeenLastCalledWith({ page: 1, pageSize: 1000 });
});

test('keeps an extra that is not in the cached menu yet', async () => {
  vi.mocked(getPizzas).mockResolvedValue(createPagedPizzas([pepperoni]));
  vi.mocked(getExtraIngredients).mockImplementationOnce(
    () => new Promise((resolve) => setTimeout(() => resolve([bacon]), 50)),
  );
  const queryClient = new QueryClient();
  queryClient.setQueryData([EXTRA_INGREDIENTS_QUERY_KEY], []);
  const pizzas = [{ ...pendingOrder.pizzas[0], extraIngredientsIds: [bacon.id] }];
  renderWithProviders(
    <QueryClientProvider client={queryClient}>
      <OrderFormLoader
        order={{ ...pendingOrder, pizzas }}
        onSaved={vi.fn()}
        onCancel={vi.fn()}
      />
    </QueryClientProvider>,
  );

  expect(await screen.findByRole('checkbox', { name: 'Бекон' })).toBeChecked();
});
