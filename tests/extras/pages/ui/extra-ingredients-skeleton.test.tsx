import { screen } from '@testing-library/react';
import { renderWithProviders } from '@tests/providers';

import { ExtraIngredientsSkeleton } from '@/pages/extras/ui/extra-ingredients-skeleton';

test('announces loading and hides the placeholder rows', () => {
  renderWithProviders(<ExtraIngredientsSkeleton />);

  expect(screen.getByRole('status', { name: 'Завантаження' })).toBeInTheDocument();
  expect(screen.queryByRole('table')).not.toBeInTheDocument();
});
