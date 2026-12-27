import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { olena } from '@tests/admin/fixtures';
import { createResponseError, renderWithProviders } from '@tests/providers';
import { signIn } from '@tests/session';

import { deleteAdmin } from '@/entities/admin/api/admin-api';
import { DeleteAdminDialog } from '@/pages/admins/ui/delete-admin-dialog';
import { removeTokens } from '@/shared/api';
import { showErrorToast, showSuccessToast } from '@/shared/kit';

vi.mock('@/entities/admin/api/admin-api', () => ({ deleteAdmin: vi.fn() }));

vi.mock('@/shared/kit/toast', () => ({ showErrorToast: vi.fn(), showSuccessToast: vi.fn(), Toaster: vi.fn() }));

const onClose = vi.fn<() => void>();

const confirmDeletion = async (): Promise<void> => {
  renderWithProviders(
    <DeleteAdminDialog
      isOpen
      admin={olena}
      finalFocus={() => true}
      onClose={onClose}
    />,
  );
  expect(screen.getByRole('alertdialog', { name: 'Видалити адміністратора «Олена Коваль»?' })).toBeInTheDocument();
  expect(deleteAdmin).not.toHaveBeenCalled();
  await userEvent.click(screen.getByRole('button', { name: 'Видалити' }));
};

beforeEach(() => {
  vi.clearAllMocks();
  signIn();
});

afterEach(() => removeTokens());

test('deletes the named administrator only after a confirmation', async () => {
  vi.mocked(deleteAdmin).mockResolvedValue();
  await confirmDeletion();

  await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
  expect(vi.mocked(deleteAdmin).mock.calls[0][0]).toBe(olena.id);
  expect(showSuccessToast).toHaveBeenCalledExactlyOnceWith('Адміністратора видалено');
});

test.each([
  [404, 'Цього адміністратора вже видалено', 1],
  [500, 'Щось пішло не так', 0],
])('explains a %i answer', async (status, text, closeCount) => {
  vi.mocked(deleteAdmin).mockRejectedValue(createResponseError(status, 'rejected'));
  await confirmDeletion();

  await waitFor(() => expect(showErrorToast).toHaveBeenCalledExactlyOnceWith(text));
  expect(onClose).toHaveBeenCalledTimes(closeCount);
});

test('leaves an ended session to its own page', async () => {
  vi.mocked(deleteAdmin).mockImplementation(() => {
    removeTokens();
    return Promise.reject(createResponseError(401, 'Not authorized'));
  });
  await confirmDeletion();

  expect(await screen.findByRole('button', { name: 'Видалити' })).toBeEnabled();
  expect(showErrorToast).not.toHaveBeenCalled();
  expect(onClose).not.toHaveBeenCalled();
});
