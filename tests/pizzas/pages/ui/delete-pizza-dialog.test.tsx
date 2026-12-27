import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { pepperoni } from '@tests/pizza/fixtures';
import { createResponseError, renderWithProviders } from '@tests/providers';
import { signIn } from '@tests/session';

import { deletePizza } from '@/entities/pizza/api/pizza-api';
import { DeletePizzaDialog } from '@/pages/pizzas/ui/delete-pizza-dialog';
import { removeTokens } from '@/shared/api';
import { showErrorToast, showSuccessToast } from '@/shared/kit';

vi.mock('@/entities/pizza/api/pizza-api', () => ({ deletePizza: vi.fn() }));

vi.mock('@/shared/kit/toast', () => ({ showErrorToast: vi.fn(), showSuccessToast: vi.fn(), Toaster: vi.fn() }));

const onClose = vi.fn<() => void>();

const confirmDeletion = async (): Promise<void> => {
  renderWithProviders(
    <DeletePizzaDialog
      isOpen
      pizza={pepperoni}
      finalFocus={() => true}
      onClose={onClose}
    />,
  );
  expect(screen.getByRole('alertdialog', { name: 'Видалити піцу «Пепероні»?' })).toBeInTheDocument();
  expect(deletePizza).not.toHaveBeenCalled();
  await userEvent.click(screen.getByRole('button', { name: 'Видалити' }));
};

beforeEach(() => {
  vi.clearAllMocks();
  signIn();
});

afterEach(() => removeTokens());

test('deletes the named pizza only after a confirmation', async () => {
  vi.mocked(deletePizza).mockResolvedValue();
  await confirmDeletion();

  await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
  expect(vi.mocked(deletePizza).mock.calls[0][0]).toBe(pepperoni.id);
  expect(showSuccessToast).toHaveBeenCalledExactlyOnceWith('Піцу видалено');
});

test.each([
  [404, 'Цю піцу вже видалено', 1],
  [500, 'Щось пішло не так', 0],
])('explains a %i answer', async (status, text, closeCount) => {
  vi.mocked(deletePizza).mockRejectedValue(createResponseError(status, 'rejected'));
  await confirmDeletion();

  await waitFor(() => expect(showErrorToast).toHaveBeenCalledExactlyOnceWith(text));
  expect(onClose).toHaveBeenCalledTimes(closeCount);
});

test('leaves an ended session to its own page', async () => {
  vi.mocked(deletePizza).mockImplementation(() => {
    removeTokens();
    return Promise.reject(createResponseError(401, 'Not authorized'));
  });
  await confirmDeletion();

  expect(await screen.findByRole('button', { name: 'Видалити' })).toBeEnabled();
  expect(showErrorToast).not.toHaveBeenCalled();
  expect(onClose).not.toHaveBeenCalled();
});
