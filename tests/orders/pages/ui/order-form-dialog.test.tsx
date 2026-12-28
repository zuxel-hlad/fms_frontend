import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createPagedClients } from '@tests/client/fixtures';
import { createPagedPizzas, pepperoni } from '@tests/pizza/fixtures';
import { renderWithProviders } from '@tests/providers';

import { createOrder } from '@/entities/order/api/order-api';
import { OrderFormDialog } from '@/pages/orders/ui/order-form-dialog';

vi.mock('@/entities/order/api/order-api', () => ({ createOrder: vi.fn(() => new Promise(() => {})) }));

vi.mock('@/entities/pizza/api/pizza-api', () => ({
  getPizzas: vi.fn(() => Promise.resolve(createPagedPizzas([pepperoni]))),
}));

vi.mock('@/entities/extra-ingredient/api/extra-ingredient-api', () => ({
  getExtraIngredients: vi.fn(() => Promise.resolve([])),
}));

vi.mock('@/entities/client/api/client-api', () => ({
  getClients: vi.fn(() => Promise.resolve(createPagedClients([]))),
}));

test('is named and cannot be closed while saving', async () => {
  const onClose = vi.fn();
  renderWithProviders(
    <OrderFormDialog
      isOpen
      finalFocus={() => null}
      onSaved={vi.fn()}
      onClose={onClose}
    />,
  );
  expect(screen.getByRole('dialog', { name: 'Нове замовлення' })).toBeInTheDocument();

  await userEvent.click(await screen.findByRole('combobox', { name: 'Піца 1' }));
  await userEvent.click(await screen.findByRole('option', { name: 'Пепероні' }));
  await userEvent.type(screen.getByLabelText('Ім’я'), 'Гість');
  await userEvent.type(screen.getByLabelText('Телефон'), '+380671234567{Enter}');
  await waitFor(() => expect(createOrder).toHaveBeenCalledOnce());
  await waitFor(() => expect(screen.getByRole('button', { name: 'Закрити' })).toBeDisabled());
  await userEvent.keyboard('{Escape}');

  expect(onClose).not.toHaveBeenCalled();
});
