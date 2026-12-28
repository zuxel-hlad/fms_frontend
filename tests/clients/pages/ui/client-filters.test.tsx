import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Address } from '@tests/address';
import { renderWithProviders } from '@tests/providers';

import { ClientFilters } from '@/pages/clients/ui/client-filters';

test('puts the search into the address and returns to the first page', async () => {
  renderWithProviders(
    <>
      <ClientFilters />
      <Address />
    </>,
    '/clients?page=3',
  );

  await userEvent.type(screen.getByRole('searchbox', { name: 'Пошук' }), 'olena{Enter}');

  expect(screen.getByRole('status')).toHaveTextContent('?search=olena');
});
