import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Address } from '@tests/address';
import { renderWithProviders } from '@tests/providers';

import { PizzaSortMenu } from '@/pages/pizzas/ui/pizza-sort-menu';

const chooseSort = async (current: string, next: string): Promise<void> => {
  await userEvent.click(screen.getByRole('button', { name: `Сортування ${current}` }));
  await userEvent.click(await screen.findByRole('menuitemradio', { name: next }));
};

test('sorts from the first page and returns to the newest', async () => {
  renderWithProviders(
    <>
      <PizzaSortMenu />
      <Address />
    </>,
    '/pizzas?page=3',
  );

  await chooseSort('Спочатку нові', 'Спочатку дешевші');
  expect(screen.getByRole('status', { hidden: true })).toHaveTextContent('?sort=price-asc');
  expect(await screen.findByRole('button', { name: 'Сортування Спочатку дешевші' })).toBeInTheDocument();

  await chooseSort('Спочатку дешевші', 'Спочатку нові');
  expect(screen.getByRole('status', { hidden: true })).toBeEmptyDOMElement();
});
