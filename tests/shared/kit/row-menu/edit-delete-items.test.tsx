import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '@tests/providers';

import { EditDeleteItems, RowMenu } from '@/shared/kit';

test('reports the chosen action', async () => {
  const onEdit = vi.fn();
  const onDelete = vi.fn();
  renderWithProviders(
    <RowMenu label="Actions">
      <EditDeleteItems
        onEdit={onEdit}
        onDelete={onDelete}
      />
    </RowMenu>,
  );
  const openMenu = (): Promise<void> => userEvent.click(screen.getByRole('button', { name: 'Actions' }));

  await openMenu();
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Редагувати' }));
  expect(onEdit).toHaveBeenCalledOnce();
  expect(onDelete).not.toHaveBeenCalled();

  await openMenu();
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Видалити' }));
  expect(onDelete).toHaveBeenCalledOnce();
});
