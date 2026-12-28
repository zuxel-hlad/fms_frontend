import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { pendingOrder } from '@tests/order/fixtures';
import { renderWithProviders } from '@tests/providers';

import { OrderStatus, type OrderStatusChange, PaymentType } from '@/entities/order';
import { OrderPaymentForm } from '@/pages/orders/ui/order-payment-form';

const onConfirm = vi.fn<(change: OrderStatusChange) => void>();

const renderForm = (paymentType: PaymentType): void =>
  renderWithProviders(
    <OrderPaymentForm
      change={{ order: { ...pendingOrder, paymentType }, status: OrderStatus.PAID }}
      isPending={false}
      onConfirm={onConfirm}
      onCancel={vi.fn()}
    />,
  );

beforeEach(() => vi.clearAllMocks());

test('warns about the bonuses only while the online payment is chosen', async () => {
  renderForm(PaymentType.ONLINE);
  expect(screen.getByRole('radio', { name: 'Онлайн' })).toBeChecked();
  expect(screen.getByRole('note')).toHaveTextContent('Клієнт отримає 100 бонусів');

  await userEvent.click(screen.getByRole('radio', { name: 'Готівка' }));

  expect(screen.queryByRole('note')).not.toBeInTheDocument();
});

test('asks for the payment type when the order still waits for it', async () => {
  renderForm(PaymentType.WAITING);
  const submit = screen.getByRole('button', { name: 'Підтвердити оплату' });
  expect(screen.queryByRole('radio', { name: 'Очікує оплати' })).not.toBeInTheDocument();
  expect(submit).toBeDisabled();

  await userEvent.click(screen.getByRole('radio', { name: 'Готівка' }));
  await userEvent.click(submit);

  expect(onConfirm).toHaveBeenCalledExactlyOnceWith(
    expect.objectContaining({ status: OrderStatus.PAID, paymentType: PaymentType.CASH }),
  );
});
