import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createResponseError, renderWithProviders } from '@tests/extra-ingredient/fixtures';
import { signIn } from '@tests/session';
import type { JSX } from 'react';

import { useDeleteExtraIngredient } from '@/entities/extra-ingredient';
import { deleteExtraIngredient } from '@/entities/extra-ingredient/api/extra-ingredient-api';
import { removeTokens } from '@/shared/api';
import { showErrorToast, showSuccessToast } from '@/shared/kit';

vi.mock('@/entities/extra-ingredient/api/extra-ingredient-api', () => ({ deleteExtraIngredient: vi.fn() }));

vi.mock('@/shared/kit/toast', () => ({ showErrorToast: vi.fn(), showSuccessToast: vi.fn(), Toaster: vi.fn() }));

const onFinish = vi.fn<() => void>();

function Harness(): JSX.Element {
  const { isDeleting, deleteById } = useDeleteExtraIngredient(onFinish);

  return <button onClick={() => deleteById(1)}>{isDeleting ? 'deleting' : 'delete'}</button>;
}

const requestDeletion = async (): Promise<void> => {
  renderWithProviders(<Harness />);
  await userEvent.click(screen.getByRole('button', { name: 'delete' }));
};

beforeEach(() => {
  vi.clearAllMocks();
  signIn();
});

afterEach(() => removeTokens());

test('reports the deletion and finishes', async () => {
  vi.mocked(deleteExtraIngredient).mockResolvedValue();
  await requestDeletion();

  await waitFor(() => expect(onFinish).toHaveBeenCalledOnce());
  expect(vi.mocked(deleteExtraIngredient).mock.calls[0][0]).toBe(1);
  expect(showSuccessToast).toHaveBeenCalledExactlyOnceWith('Добавку видалено');
});

test('finishes when the extra is already gone', async () => {
  vi.mocked(deleteExtraIngredient).mockRejectedValue(createResponseError(404, 'Ingredient not found'));
  await requestDeletion();

  await waitFor(() => expect(onFinish).toHaveBeenCalledOnce());
  expect(showErrorToast).toHaveBeenCalledExactlyOnceWith('Цю добавку вже видалено');
});

test('explains another failure without finishing', async () => {
  vi.mocked(deleteExtraIngredient).mockRejectedValue(createResponseError(500, 'Internal server error'));
  await requestDeletion();

  await waitFor(() => expect(showErrorToast).toHaveBeenCalledExactlyOnceWith('Щось пішло не так'));
  expect(onFinish).not.toHaveBeenCalled();
});

test('leaves an ended session to its own page', async () => {
  vi.mocked(deleteExtraIngredient).mockImplementation(() => {
    removeTokens();
    return Promise.reject(createResponseError(401, 'Not authorized'));
  });
  await requestDeletion();

  await waitFor(() => expect(screen.getByRole('button', { name: 'delete' })).toBeInTheDocument());
  expect(deleteExtraIngredient).toHaveBeenCalledOnce();
  expect(showErrorToast).not.toHaveBeenCalled();
  expect(onFinish).not.toHaveBeenCalled();
});
