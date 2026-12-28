import { screen } from '@testing-library/react';
import { renderWithProviders } from '@tests/providers';

import { ClientsTable } from '@/pages/clients/ui/clients-table';

test('names the columns', () => {
  renderWithProviders(<ClientsTable>{null}</ClientsTable>);

  const columns = screen.getAllByRole('columnheader').map(({ textContent }) => textContent);
  expect(columns).toEqual(['Клієнт', 'Email', 'Телефон', 'Бонуси', 'Дії']);
});
