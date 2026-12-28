import { screen, within } from '@testing-library/react';
import { createPagedOrders, paidOrder } from '@tests/order/fixtures';
import { renderWithProviders } from '@tests/providers';

import { OrdersPage } from '@/pages/orders';

vi.mock('@/entities/order/api/order-api', () => ({
  getOrders: vi.fn(() => Promise.resolve(createPagedOrders([paidOrder]))),
}));

test('shows the orders', async () => {
  renderWithProviders(<OrdersPage />);

  expect(await within(screen.getByRole('main')).findByRole('table', { name: 'Замовлення' })).toBeInTheDocument();
});
