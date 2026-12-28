import { screen } from '@testing-library/react';
import { renderWithProviders } from '@tests/providers';

import { ClientsSkeleton } from '@/pages/clients/ui/clients-skeleton';

test('announces the loading and hides the placeholder table', () => {
  renderWithProviders(<ClientsSkeleton />);

  expect(screen.getByRole('status', { name: 'Завантаження' })).toBeInTheDocument();
  expect(screen.queryByRole('table')).not.toBeInTheDocument();
});
