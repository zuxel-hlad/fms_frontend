import { screen } from '@testing-library/react';
import { renderWithProviders } from '@tests/extra-ingredient/fixtures';

import { ExtraIngredientsTable } from '@/pages/extras/ui/extra-ingredients-table';

test('names the table and its columns', () => {
  renderWithProviders(
    <ExtraIngredientsTable>
      <tr />
    </ExtraIngredientsTable>,
  );

  expect(screen.getByRole('table', { name: 'Добавки' })).toBeInTheDocument();
  expect(screen.getAllByRole('columnheader').map(({ textContent }) => textContent)).toEqual([
    'Назва UA / EN',
    'Ккал',
    'Ціна',
    'Дії',
  ]);
});
