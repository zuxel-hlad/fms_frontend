import { screen, within } from '@testing-library/react';
import { createPagedAdmins, olena } from '@tests/admin/fixtures';
import { renderWithProviders } from '@tests/providers';
import { admin } from '@tests/session';

import { AdminsPage } from '@/pages/admins';

vi.mock('@/entities/admin/api/admin-api', () => ({
  getAdmins: vi.fn(() => Promise.resolve(createPagedAdmins([olena]))),
}));

vi.mock('@/entities/user/api/user-api', () => ({ getAuthUser: vi.fn(() => Promise.resolve(admin)) }));

test('shows the administrators', async () => {
  renderWithProviders(<AdminsPage />);

  expect(await within(screen.getByRole('main')).findByRole('table', { name: 'Адміністратори' })).toBeInTheDocument();
});
