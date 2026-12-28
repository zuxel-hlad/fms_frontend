import { screen } from '@testing-library/react';
import { renderWithProviders } from '@tests/providers';

import { AdminsTable } from '@/pages/admins/ui/admins-table';

test('names the columns', () => {
  renderWithProviders(<AdminsTable>{null}</AdminsTable>);

  const columns = screen.getAllByRole('columnheader').map(({ textContent }) => textContent);
  expect(columns).toEqual(['Адміністратор', 'Email', 'Телефон', 'Дії']);
});
