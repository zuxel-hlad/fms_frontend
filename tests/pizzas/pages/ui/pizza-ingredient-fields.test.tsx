import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '@tests/providers';

import { PizzaIngredientFields } from '@/pages/pizzas/ui/pizza-ingredient-fields';

const onAdd = vi.fn();
const onRemove = vi.fn();

const renderFields = (isSaving: boolean): void =>
  renderWithProviders(
    <PizzaIngredientFields
      rows={[{ key: 'a' }, { key: 'b', nameUaError: 'Введіть назву' }]}
      isSaving={isSaving}
      register={vi.fn()}
      onAdd={onAdd}
      onRemove={onRemove}
    />,
  );

test('numbers the rows, shows their errors and keeps the focus after a removal', async () => {
  renderFields(false);
  expect(screen.getByRole('textbox', { name: 'Інгредієнт 2 українською' })).toHaveAccessibleDescription(
    'Введіть назву',
  );

  await userEvent.click(screen.getByRole('button', { name: 'Прибрати інгредієнт 2' }));
  expect(onRemove).toHaveBeenCalledExactlyOnceWith(1);
  expect(screen.getByRole('button', { name: 'Додати інгредієнт' })).toHaveFocus();

  await userEvent.click(screen.getByRole('button', { name: 'Додати інгредієнт' }));
  expect(onAdd).toHaveBeenCalledOnce();
});

test('is locked while saving', () => {
  renderFields(true);

  screen.getAllByRole('button').forEach((button) => expect(button).toBeDisabled());
  screen.getAllByRole('textbox').forEach((field) => expect(field).toHaveAttribute('readonly'));
});
