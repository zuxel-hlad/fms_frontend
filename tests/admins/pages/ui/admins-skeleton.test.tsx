import { screen } from '@testing-library/react';
import { renderWithProviders } from '@tests/providers';

import { AdminsSkeleton } from '@/pages/admins/ui/admins-skeleton';

test('announces the loading and hides the placeholder table', () => {
  renderWithProviders(<AdminsSkeleton />);

  expect(screen.getByRole('status', { name: 'Завантаження' })).toBeInTheDocument();
  expect(screen.queryByRole('table')).not.toBeInTheDocument();
});
