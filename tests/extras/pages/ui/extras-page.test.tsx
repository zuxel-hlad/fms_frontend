import { screen, within } from '@testing-library/react';
import { bacon } from '@tests/extra-ingredient/fixtures';
import { renderWithProviders } from '@tests/providers';

import { ExtrasPage } from '@/pages/extras';

vi.mock('@/entities/extra-ingredient/api/extra-ingredient-api', () => ({
  getExtraIngredients: vi.fn(() => Promise.resolve([bacon])),
}));

test('shows the extras', async () => {
  renderWithProviders(<ExtrasPage />);

  expect(await within(screen.getByRole('main')).findByRole('table', { name: 'Добавки' })).toBeInTheDocument();
});
