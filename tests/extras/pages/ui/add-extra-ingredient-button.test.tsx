import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '@tests/extra-ingredient/fixtures';
import { createRef } from 'react';

import { AddExtraIngredientButton } from '@/pages/extras/ui/add-extra-ingredient-button';

test('reports a click and exposes the button for focus', async () => {
  const ref = createRef<HTMLButtonElement>();
  const onClick = vi.fn();
  renderWithProviders(
    <AddExtraIngredientButton
      ref={ref}
      onClick={onClick}
    />,
  );

  const button = screen.getByRole('button', { name: 'Додати добавку' });
  await userEvent.click(button);

  expect(onClick).toHaveBeenCalledOnce();
  expect(ref.current).toBe(button);
});
