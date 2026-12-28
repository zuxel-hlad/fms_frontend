import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { paidOrder } from '@tests/order/fixtures';
import { renderWithProviders } from '@tests/providers';

import { OrderStatus } from '@/entities/order';
import { OrderBonusDialog } from '@/pages/orders/ui/order-bonus-dialog';

const onClose = vi.fn<() => void>();

const renderDialog = (isPending: boolean): void =>
  renderWithProviders(
    <OrderBonusDialog
      isOpen
      change={{ order: paidOrder, status: OrderStatus.CANCELED }}
      isPending={isPending}
      finalFocus={() => null}
      onConfirm={vi.fn()}
      onClose={onClose}
    />,
  );

beforeEach(() => vi.clearAllMocks());

test('names the order and closes without a change', async () => {
  renderDialog(false);
  expect(
    screen.getByRole('alertdialog', { name: 'Змінити статус замовлення 10428 на «Скасовано»?' }),
  ).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Змінити статус' })).toBeEnabled();

  await userEvent.click(screen.getByRole('button', { name: 'Скасувати' }));

  expect(onClose).toHaveBeenCalledOnce();
});

test('stays open while the change is being saved', async () => {
  renderDialog(true);

  await userEvent.keyboard('{Escape}');

  expect(screen.getByRole('button', { name: 'Скасувати' })).toBeDisabled();
  expect(onClose).not.toHaveBeenCalled();
});
