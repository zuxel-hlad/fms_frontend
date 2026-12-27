import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '@tests/providers';

import { AdminFilters } from '@/pages/admins/ui/admin-filters';

test('clears every field, even one that is not applied yet', async () => {
  renderWithProviders(<AdminFilters />, '/admins?orderId=5');
  const filters = within(screen.getByRole('search'));
  const reset = filters.getByRole('button', { name: 'Скинути' });

  await userEvent.type(filters.getByRole('searchbox', { name: 'Пошук' }), 'anna');
  await userEvent.click(reset);

  expect(filters.getByRole('searchbox', { name: 'Пошук' })).toHaveValue('');
  expect(filters.getByLabelText('ID замовлення')).toHaveValue('');
  await waitFor(() => expect(reset).toHaveAttribute('aria-disabled', 'true'));
  expect(reset).toHaveFocus();
});
