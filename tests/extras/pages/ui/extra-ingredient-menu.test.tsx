import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { bacon } from '@tests/extra-ingredient/fixtures';
import { renderWithProviders } from '@tests/providers';

import { ExtraIngredientMenu } from '@/pages/extras/ui/extra-ingredient-menu';

test('offers to edit and delete its extra', async () => {
  const onEdit = vi.fn();
  const onDelete = vi.fn();
  renderWithProviders(
    <ExtraIngredientMenu
      extraIngredient={bacon}
      onEdit={onEdit}
      onDelete={onDelete}
    />,
  );
  const openMenu = (): Promise<void> => userEvent.click(screen.getByRole('button', { name: 'Дії з добавкою «Бекон»' }));

  await openMenu();
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Редагувати' }));
  expect(onEdit).toHaveBeenCalledExactlyOnceWith(bacon);

  await openMenu();
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Видалити' }));
  expect(onDelete).toHaveBeenCalledExactlyOnceWith(bacon);
});
