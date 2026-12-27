import { screen } from '@testing-library/react';
import { renderWithProviders } from '@tests/providers';

import { PizzasSkeleton } from '@/pages/pizzas/ui/pizzas-skeleton';

test('announces the loading and hides the placeholder table', () => {
  renderWithProviders(<PizzasSkeleton />);

  expect(screen.getByRole('status', { name: 'Завантаження' })).toBeInTheDocument();
  expect(screen.queryByRole('table')).not.toBeInTheDocument();
});
