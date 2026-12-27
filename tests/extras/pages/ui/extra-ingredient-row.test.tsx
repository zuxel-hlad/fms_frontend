import { screen } from '@testing-library/react';
import { bacon, renderWithProviders } from '@tests/extra-ingredient/fixtures';

import { ExtraIngredientRow } from '@/pages/extras/ui/extra-ingredient-row';

test('shows both names, calories and price', () => {
  renderWithProviders(
    <table>
      <tbody>
        <ExtraIngredientRow
          extraIngredient={bacon}
          onEdit={vi.fn()}
          onDelete={vi.fn()}
        />
      </tbody>
    </table>,
  );

  const cells = screen.getAllByRole('cell').slice(0, 3);
  expect(cells.map(({ textContent }) => textContent)).toEqual(['БеконBacon', '160', '+45 ₴']);
});
