import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { pendingOrder } from '@tests/order/fixtures';
import { diablo, pepperoni } from '@tests/pizza/fixtures';
import { renderWithProviders } from '@tests/providers';
import type { JSX } from 'react';

import { type Order, useOrderForm } from '@/entities/order';
import type { Pizza } from '@/entities/pizza';
import { OrderPizzaField } from '@/pages/orders/ui/order-pizza-field';

interface HarnessProps {
  order?: Order;
  pizzas: Pizza[];
}

function Harness({ order, pizzas }: HarnessProps): JSX.Element {
  const { control } = useOrderForm({ order, menuExtrasIds: [], onFinish: vi.fn() });

  return (
    <OrderPizzaField
      index={0}
      pizzas={pizzas}
      control={control}
      isDisabled={false}
    />
  );
}

test('finds a pizza by a part of its name and keeps the choice', async () => {
  renderWithProviders(<Harness pizzas={[pepperoni, diablo]} />);
  const field = screen.getByRole('combobox', { name: 'Піца 1' });

  await userEvent.type(field, 'діа');
  expect(await screen.findAllByRole('option')).toHaveLength(1);
  await userEvent.click(screen.getByRole('option', { name: 'Діабло' }));

  expect(field).toHaveValue('Діабло');
});

test('explains an empty field when the ordered pizza has left the menu', async () => {
  const [orderedPizza] = pendingOrder.pizzas;
  const order = { ...pendingOrder, pizzas: [{ ...orderedPizza, pizzaId: 404 }] };

  renderWithProviders(
    <Harness
      order={order}
      pizzas={[pepperoni, diablo]}
    />,
  );
  const field = screen.getByRole('combobox', { name: 'Піца 1' });

  expect(field).toHaveAccessibleDescription('Цієї піци вже немає в меню');

  await userEvent.click(field);
  await userEvent.click(await screen.findByRole('option', { name: 'Діабло' }));

  expect(field).not.toHaveAccessibleDescription();
});
