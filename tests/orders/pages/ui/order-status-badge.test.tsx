import { screen } from '@testing-library/react';
import { renderWithProviders } from '@tests/providers';

import { OrderStatus } from '@/entities/order';
import { OrderStatusBadge } from '@/pages/orders/ui/order-status-badge';

test.each([
  [OrderStatus.PENDING, 'Очікує'],
  [OrderStatus.PAID, 'Оплачено'],
  [OrderStatus.DONE, 'Виконано'],
  [OrderStatus.CANCELED, 'Скасовано'],
])('names the status %s', (status, name) => {
  renderWithProviders(<OrderStatusBadge status={status} />);

  expect(screen.getByText(name)).toBeInTheDocument();
});
