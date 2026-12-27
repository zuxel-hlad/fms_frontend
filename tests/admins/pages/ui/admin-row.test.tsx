import { screen } from '@testing-library/react';
import { olena } from '@tests/admin/fixtures';
import { renderWithProviders } from '@tests/providers';

import { AdminRow } from '@/pages/admins/ui/admin-row';

test('shows the initials, the name and the contacts as links', () => {
  renderWithProviders(
    <table>
      <tbody>
        <AdminRow
          admin={olena}
          isCurrentUser={false}
          onEdit={vi.fn()}
          onDelete={vi.fn()}
        />
      </tbody>
    </table>,
  );

  expect(screen.getByText('ОК')).toBeInTheDocument();
  expect(screen.getByText('Олена Коваль')).toBeInTheDocument();
  expect(screen.getAllByRole('link', { name: olena.email })[0]).toHaveAttribute('href', 'mailto:olena@hotbox.test');
  expect(screen.getAllByRole('link', { name: olena.phone })[0]).toHaveAttribute('href', 'tel:+380671234567');
});
