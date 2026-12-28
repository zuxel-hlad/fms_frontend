import { screen } from '@testing-library/react';
import { paidOrder } from '@tests/order/fixtures';
import { renderWithProviders } from '@tests/providers';

import { OrderRow } from '@/pages/orders/ui/order-row';

test('shows the client, the local time, the number of pizzas, the payment and the sum', () => {
  renderWithProviders(
    <table>
      <tbody>
        <OrderRow
          order={paidOrder}
          isStatusChanging={false}
          onEdit={vi.fn()}
          onStatusChange={vi.fn()}
        />
      </tbody>
    </table>,
  );

  const cells = screen.getAllByRole('cell').map(({ textContent }) => textContent?.replace(/\s/g, ' '));
  expect(cells).toEqual([
    '10428Олена Коваль+38067123456710.10.26, 14:32 · Онлайн',
    '10.10.26, 14:32Онлайн',
    'Олена Коваль+380671234567',
    '+380671234567',
    '2 поз. · 3 шт',
    'Онлайн',
    'Оплачено',
    '1 702 ₴Оплачено',
    '',
  ]);
  expect(screen.getAllByRole('link')[0]).toHaveAttribute('href', 'tel:+380671234567');
});
