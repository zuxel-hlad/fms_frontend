import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { paidOrder } from '@tests/order/fixtures';
import { renderWithProviders } from '@tests/providers';

import { OrderStatus } from '@/entities/order';
import { OrderMenu } from '@/pages/orders/ui/order-menu';

test('marks the current status, reports only another one and offers to edit', async () => {
  const onStatusChange = vi.fn();
  const onEdit = vi.fn();
  renderWithProviders(
    <OrderMenu
      order={paidOrder}
      isStatusChanging={false}
      onEdit={onEdit}
      onStatusChange={onStatusChange}
    />,
  );
  const trigger = screen.getByRole('button', { name: 'Дії із замовленням 10428' });

  await userEvent.click(trigger);
  expect(await screen.findAllByRole('menuitemradio')).toHaveLength(4);
  expect(screen.getByRole('menuitemradio', { name: 'Оплачено' })).toBeChecked();
  await userEvent.click(screen.getByRole('menuitemradio', { name: 'Оплачено' }));
  expect(onStatusChange).not.toHaveBeenCalled();

  await userEvent.click(trigger);
  await userEvent.click(await screen.findByRole('menuitemradio', { name: 'Виконано' }));
  expect(onStatusChange).toHaveBeenCalledExactlyOnceWith(paidOrder, OrderStatus.DONE);

  await userEvent.click(trigger);
  expect(await screen.findByRole('group', { name: 'Статус' })).toBeInTheDocument();
  await userEvent.click(screen.getByRole('menuitem', { name: 'Редагувати' }));
  expect(onEdit).toHaveBeenCalledExactlyOnceWith(paidOrder);
});
