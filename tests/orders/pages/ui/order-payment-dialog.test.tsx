import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { pendingOrder } from '@tests/order/fixtures';
import { renderWithProviders } from '@tests/providers';

import { OrderStatus } from '@/entities/order';
import { OrderPaymentDialog } from '@/pages/orders/ui/order-payment-dialog';

const onClose = vi.fn<() => void>();

const renderDialog = (isPending: boolean): void =>
  renderWithProviders(
    <OrderPaymentDialog
      isOpen
      change={{ order: pendingOrder, status: OrderStatus.PAID }}
      isPending={isPending}
      finalFocus={() => null}
      onConfirm={vi.fn()}
      onClose={onClose}
    />,
  );

beforeEach(() => vi.clearAllMocks());

test('names the order and closes without a change', async () => {
  renderDialog(false);
  expect(screen.getByRole('dialog', { name: 'Оплата замовлення 10427' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Підтвердити оплату' })).toBeEnabled();

  await userEvent.click(screen.getByRole('button', { name: 'Скасувати' }));

  expect(onClose).toHaveBeenCalledOnce();
});

test('stays open while the change is being saved', async () => {
  renderDialog(true);

  await userEvent.keyboard('{Escape}');

  expect(screen.getByRole('button', { name: 'Скасувати' })).toBeDisabled();
  expect(onClose).not.toHaveBeenCalled();
});
