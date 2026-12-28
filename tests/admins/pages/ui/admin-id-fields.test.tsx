import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Address } from '@tests/address';
import { renderWithProviders } from '@tests/providers';

import { AdminIdFields } from '@/pages/admins/ui/admin-id-fields';

test('filters by the order and the client', async () => {
  renderWithProviders(
    <>
      <AdminIdFields />
      <Address />
    </>,
    '/admins?orderId=5',
  );
  expect(screen.getByLabelText('ID замовлення')).toHaveValue('5');

  await userEvent.type(screen.getByLabelText('ID замовлення'), '1');
  await userEvent.type(screen.getByLabelText('ID клієнта'), '7');

  await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('?orderId=51&userId=7'));
});
