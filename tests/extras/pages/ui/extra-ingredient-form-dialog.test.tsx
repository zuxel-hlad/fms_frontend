import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { bacon } from '@tests/extra-ingredient/fixtures';
import { renderWithProviders } from '@tests/providers';

import type { ExtraIngredient } from '@/entities/extra-ingredient';
import { updateExtraIngredient } from '@/entities/extra-ingredient/api/extra-ingredient-api';
import { ExtraIngredientFormDialog } from '@/pages/extras/ui/extra-ingredient-form-dialog';

vi.mock('@/entities/extra-ingredient/api/extra-ingredient-api', () => ({ updateExtraIngredient: vi.fn() }));

const onClose = vi.fn<() => void>();

const renderDialog = (extraIngredient?: ExtraIngredient): void =>
  renderWithProviders(
    <ExtraIngredientFormDialog
      isOpen
      extraIngredient={extraIngredient}
      finalFocus={() => true}
      onClose={onClose}
    />,
  );

beforeEach(() => vi.clearAllMocks());

test('names the new extra dialog and starts at the first field', async () => {
  renderDialog();

  expect(screen.getByRole('dialog', { name: 'Нова добавка' })).toBeInTheDocument();
  await waitFor(() => expect(screen.getByLabelText('Назва українською')).toHaveFocus());

  await userEvent.keyboard('{Escape}');
  expect(onClose).toHaveBeenCalledOnce();
});

test('names the edited extra and cannot be closed while saving', async () => {
  vi.mocked(updateExtraIngredient).mockReturnValue(new Promise(() => {}));
  renderDialog(bacon);
  expect(screen.getByRole('dialog', { name: 'Редагування · Бекон' })).toBeInTheDocument();

  await userEvent.type(screen.getByLabelText('Ціна, ₴'), '0{Enter}');
  await waitFor(() => expect(screen.getByRole('button', { name: 'Закрити' })).toBeDisabled());
  await userEvent.keyboard('{Escape}');

  expect(onClose).not.toHaveBeenCalled();
});
