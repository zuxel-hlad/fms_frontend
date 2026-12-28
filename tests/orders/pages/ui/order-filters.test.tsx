import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '@tests/providers';

import { OrderFilters } from '@/pages/orders/ui/order-filters';

test('clears every field, even one that is not applied yet', async () => {
  renderWithProviders(<OrderFilters />, '/orders?orderId=7&status=PAID');
  const filters = within(screen.getByRole('search'));
  const reset = filters.getByRole('button', { name: 'Скинути' });

  await userEvent.type(filters.getByRole('searchbox', { name: 'Пошук' }), 'олена');
  await userEvent.click(reset);

  expect(filters.getByRole('searchbox', { name: 'Пошук' })).toHaveValue('');
  expect(filters.getByLabelText('ID')).toHaveValue('');
  expect(filters.getByRole('button', { name: 'Статус Усі статуси' })).toBeInTheDocument();
  await waitFor(() => expect(reset).toHaveAttribute('aria-disabled', 'true'));
});

test('offers the other filters in the window, without counting the search', async () => {
  renderWithProviders(<OrderFilters />, '/orders?search=a&status=PAID&dateFrom=2026-10-01');

  await userEvent.click(screen.getByRole('button', { name: 'Фільтри, застосовано: 2' }));
  const dialog = within(await screen.findByRole('dialog', { name: 'Фільтри' }));

  expect(dialog.getByLabelText('Дата від')).toHaveValue('2026-10-01');
  expect(dialog.getByRole('button', { name: 'Статус Оплачено' })).toBeInTheDocument();
});
