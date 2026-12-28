import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { olena } from '@tests/admin/fixtures';
import { renderWithProviders } from '@tests/providers';
import { admin } from '@tests/session';

import type { Admin } from '@/entities/admin';
import { AdminMenu } from '@/pages/admins/ui/admin-menu';

vi.mock('@/entities/user/api/user-api', () => ({ getAuthUser: vi.fn(() => Promise.resolve(admin)) }));

const onEdit = vi.fn();
const onDelete = vi.fn();

const openMenu = async (shownAdmin: Admin, isCurrentUser: boolean): Promise<void> => {
  renderWithProviders(
    <AdminMenu
      admin={shownAdmin}
      isCurrentUser={isCurrentUser}
      onEdit={onEdit}
      onDelete={onDelete}
    />,
  );
  await userEvent.click(screen.getByRole('button', { name: /^Дії з адміністратором/ }));
};

test('offers to edit and delete another administrator', async () => {
  await openMenu(olena, false);
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Видалити' }));

  expect(onDelete).toHaveBeenCalledExactlyOnceWith(olena);
  expect(onEdit).not.toHaveBeenCalled();
});

test('leads the current user to the profile and does not offer to delete the account', async () => {
  await openMenu(admin, true);

  expect(await screen.findByRole('menuitem', { name: 'Мій профіль' })).toHaveAttribute('href', '/profile');
  expect(screen.getAllByRole('menuitem')).toHaveLength(1);
});
