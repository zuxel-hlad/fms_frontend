import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { olena } from '@tests/admin/fixtures';
import { renderWithProviders } from '@tests/providers';

import type { Admin } from '@/entities/admin';
import { updatePersonalData } from '@/entities/user/api/user-api';
import { AdminFormDialog } from '@/pages/admins/ui/admin-form-dialog';

vi.mock('@/entities/user/api/user-api', () => ({ getAuthUser: vi.fn(), updatePersonalData: vi.fn() }));

const onClose = vi.fn<() => void>();

const renderDialog = (admin?: Admin): void =>
  renderWithProviders(
    <AdminFormDialog
      isOpen
      admin={admin}
      finalFocus={() => true}
      onSaved={vi.fn()}
      onClose={onClose}
    />,
  );

beforeEach(() => {
  vi.clearAllMocks();
});

test('names the new administrator dialog and starts at the first field', async () => {
  renderDialog();

  expect(screen.getByRole('dialog', { name: 'Новий адміністратор' })).toBeInTheDocument();
  await waitFor(() => expect(screen.getByLabelText('Ім’я')).toHaveFocus());

  await userEvent.keyboard('{Escape}');
  expect(onClose).toHaveBeenCalledOnce();
});

test('names the edited administrator and cannot be closed while saving', async () => {
  vi.mocked(updatePersonalData).mockReturnValue(new Promise(() => {}));
  renderDialog(olena);
  expect(screen.getByRole('dialog', { name: 'Редагування · Олена Коваль' })).toBeInTheDocument();

  await userEvent.type(screen.getByLabelText('Прізвище'), 'а{Enter}');
  await waitFor(() => expect(screen.getByRole('button', { name: 'Закрити' })).toBeDisabled());
  await userEvent.keyboard('{Escape}');

  expect(onClose).not.toHaveBeenCalled();
});
