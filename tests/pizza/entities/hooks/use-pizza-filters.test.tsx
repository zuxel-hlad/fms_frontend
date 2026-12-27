import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '@tests/providers';
import type { JSX } from 'react';
import { useLocation } from 'react-router';

import { usePizzaFilters } from '@/entities/pizza';

function Harness(): JSX.Element {
  const { search } = useLocation();
  const { isFiltered, changeFilter, resetFilters } = usePizzaFilters();

  return (
    <>
      <output>{search}</output>
      <p>{isFiltered ? 'filtered' : 'everyone'}</p>
      <button onClick={() => changeFilter('priceMin', '12')}>set</button>
      <button onClick={() => changeFilter('priceMin', '')}>clear</button>
      <button onClick={resetFilters}>reset</button>
    </>
  );
}

const press = (name: string): Promise<void> => userEvent.click(screen.getByRole('button', { name }));

test('keeps the filters in the address and returns to the first page', async () => {
  renderWithProviders(<Harness />, '/pizzas?search=anna&page=3');
  const address = screen.getByRole('status');

  await press('set');
  expect(address).toHaveTextContent('?search=anna&priceMin=12');

  await press('clear');
  expect(address.textContent).toBe('?search=anna');
  expect(screen.getByText('filtered')).toBeInTheDocument();

  await press('reset');
  expect(address).toBeEmptyDOMElement();
  expect(screen.getByText('everyone')).toBeInTheDocument();
});
