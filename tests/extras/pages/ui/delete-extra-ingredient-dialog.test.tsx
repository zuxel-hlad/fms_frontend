import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { bacon } from '@tests/extra-ingredient/fixtures';
import { renderWithProviders } from '@tests/providers';

import { deleteExtraIngredient } from '@/entities/extra-ingredient/api/extra-ingredient-api';
import { DeleteExtraIngredientDialog } from '@/pages/extras/ui/delete-extra-ingredient-dialog';

vi.mock('@/entities/extra-ingredient/api/extra-ingredient-api', () => ({ deleteExtraIngredient: vi.fn() }));

test('names the extra and deletes it only after a confirmation', async () => {
  vi.mocked(deleteExtraIngredient).mockResolvedValue();
  const onClose = vi.fn<() => void>();
  renderWithProviders(
    <DeleteExtraIngredientDialog
      isOpen
      extraIngredient={bacon}
      finalFocus={() => true}
      onClose={onClose}
    />,
  );

  expect(screen.getByRole('alertdialog', { name: 'Видалити добавку «Бекон»?' })).toHaveAccessibleDescription(
    'Дію не можна скасувати. Добавка зникне з меню.',
  );
  expect(deleteExtraIngredient).not.toHaveBeenCalled();

  await userEvent.click(screen.getByRole('button', { name: 'Видалити' }));

  await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
  expect(vi.mocked(deleteExtraIngredient).mock.calls[0][0]).toBe(bacon.id);
});
