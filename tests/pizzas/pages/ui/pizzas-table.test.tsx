import { screen } from '@testing-library/react';
import { renderWithProviders } from '@tests/providers';

import { PizzasTable } from '@/pages/pizzas/ui/pizzas-table';

test('names the columns', () => {
  renderWithProviders(<PizzasTable>{null}</PizzasTable>);

  const columns = screen.getAllByRole('columnheader').map(({ textContent }) => textContent);
  expect(columns).toEqual(['Назва UA / EN', 'Склад', 'Ккал', 'Лайки', 'Ціна', 'Дії']);
});
