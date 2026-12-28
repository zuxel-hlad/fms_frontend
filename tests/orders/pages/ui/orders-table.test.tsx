import { screen } from '@testing-library/react';
import { renderWithProviders } from '@tests/providers';

import { OrdersTable } from '@/pages/orders/ui/orders-table';

test('names the columns', () => {
  renderWithProviders(<OrdersTable>{null}</OrdersTable>);

  const columns = screen.getAllByRole('columnheader').map(({ textContent }) => textContent);
  expect(columns).toEqual(['ID', 'Дата', 'Клієнт', 'Телефон', 'Позиції', 'Тип оплати', 'Статус', 'Сума', 'Дії']);
});
