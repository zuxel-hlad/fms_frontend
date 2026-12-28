import { screen } from '@testing-library/react';
import { renderWithProviders } from '@tests/providers';

import { OrdersSkeleton } from '@/pages/orders/ui/orders-skeleton';

test('announces the loading and hides the placeholder table', () => {
  renderWithProviders(<OrdersSkeleton />);

  expect(screen.getByRole('status', { name: 'Завантаження' })).toBeInTheDocument();
  expect(screen.queryByRole('table')).not.toBeInTheDocument();
});
