import { screen, within } from '@testing-library/react';
import { createPagedClients, olena } from '@tests/client/fixtures';
import { renderWithProviders } from '@tests/providers';

import { ClientsPage } from '@/pages/clients';

vi.mock('@/entities/client/api/client-api', () => ({
  getClients: vi.fn(() => Promise.resolve(createPagedClients([olena]))),
}));

test('shows the clients', async () => {
  renderWithProviders(<ClientsPage />);

  expect(await within(screen.getByRole('main')).findByRole('table', { name: 'Клієнти' })).toBeInTheDocument();
});
