import { screen } from '@testing-library/react';
import { bacon } from '@tests/extra-ingredient/fixtures';
import { renderWithProviders } from '@tests/providers';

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
