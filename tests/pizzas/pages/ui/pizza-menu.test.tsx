import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { pepperoni } from '@tests/pizza/fixtures';
import { renderWithProviders } from '@tests/providers';

import { PizzaMenu } from '@/pages/pizzas/ui/pizza-menu';

test('offers to edit and delete the named pizza', async () => {
  const onEdit = vi.fn();
  const onDelete = vi.fn();
  renderWithProviders(
    <PizzaMenu
      pizza={pepperoni}
      onEdit={onEdit}
      onDelete={onDelete}
    />,
  );
  const trigger = screen.getByRole('button', { name: 'Дії з піцою «Пепероні»' });

  await userEvent.click(trigger);
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Редагувати' }));
  expect(onEdit).toHaveBeenCalledExactlyOnceWith(pepperoni);

  await userEvent.click(trigger);
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Видалити' }));
  expect(onDelete).toHaveBeenCalledExactlyOnceWith(pepperoni);
});
