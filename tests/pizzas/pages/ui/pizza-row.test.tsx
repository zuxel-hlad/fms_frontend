import { screen } from '@testing-library/react';
import { pepperoni } from '@tests/pizza/fixtures';
import { renderWithProviders } from '@tests/providers';

import { PizzaRow } from '@/pages/pizzas/ui/pizza-row';

test('shows the names, the composition and the numbers', () => {
  renderWithProviders(
    <table>
      <tbody>
        <PizzaRow
          pizza={pepperoni}
          onEdit={vi.fn()}
          onDelete={vi.fn()}
        />
      </tbody>
    </table>,
  );

  const cells = screen.getAllByRole('cell').map(({ textContent }) => textContent?.replace(/\s/g, ' '));
  expect(cells[0]).toBe('ПепероніPepperoni229 ₴ · 1 040 ккал · 512 лайків');
  expect(cells.slice(1, 5)).toEqual(['Томатний соус, Моцарела', '1 040', '512', '229 ₴']);
});
