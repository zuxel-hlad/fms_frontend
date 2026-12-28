import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { bacon } from '@tests/extra-ingredient/fixtures';
import { pepperoni } from '@tests/pizza/fixtures';
import { renderWithProviders } from '@tests/providers';
import type { JSX } from 'react';

import type { ExtraIngredient } from '@/entities/extra-ingredient';
import { useOrderForm } from '@/entities/order';
import { OrderPizzaRow } from '@/pages/orders/ui/order-pizza-row';

const onRemove = vi.fn();

interface HarnessProps {
  extraIngredients: ExtraIngredient[];
}

function Harness({ extraIngredients }: HarnessProps): JSX.Element {
  const { control, register } = useOrderForm({ menuExtrasIds: [], onFinish: vi.fn() });

  return (
    <OrderPizzaRow
      isRemovable
      row={{ key: 'first', pizzaError: 'no pizza', countError: 'no count' }}
      index={0}
      pizzas={[pepperoni]}
      extraIngredients={extraIngredients}
      control={control}
      register={register}
      isDisabled={false}
      onRemove={onRemove}
    />
  );
}

test('starts with one plain pizza, shows the errors and can be removed', async () => {
  renderWithProviders(<Harness extraIngredients={[bacon]} />);

  expect(screen.getByLabelText('Кількість')).toHaveValue('1');
  expect(screen.getByLabelText('Кількість')).toHaveAccessibleDescription('no count');
  expect(screen.getByRole('combobox', { name: 'Піца 1' })).toHaveAccessibleDescription('no pizza');
  expect(screen.getByRole('radio', { name: 'Звичайний' })).toBeChecked();
  expect(screen.getByRole('checkbox', { name: 'Бекон' })).not.toBeChecked();

  await userEvent.click(screen.getByRole('button', { name: 'Прибрати піцу 1' }));
  expect(onRemove).toHaveBeenCalledExactlyOnceWith(0);
});

test('hides the extras when there are none', () => {
  renderWithProviders(<Harness extraIngredients={[]} />);

  expect(screen.queryByRole('group', { name: 'Добавки' })).not.toBeInTheDocument();
});
