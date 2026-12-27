import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { pepperoni } from '@tests/pizza/fixtures';
import { renderWithProviders } from '@tests/providers';

import type { Pizza } from '@/entities/pizza';
import { updatePizza } from '@/entities/pizza/api/pizza-api';
import { PizzaFormDialog } from '@/pages/pizzas/ui/pizza-form-dialog';

vi.mock('@/entities/pizza/api/pizza-api', () => ({ updatePizza: vi.fn() }));

const onClose = vi.fn<() => void>();

const renderDialog = (pizza?: Pizza): void =>
  renderWithProviders(
    <PizzaFormDialog
      isOpen
      pizza={pizza}
      finalFocus={() => true}
      onSaved={vi.fn()}
      onClose={onClose}
    />,
  );

beforeEach(() => {
  vi.clearAllMocks();
});

test('names the new pizza dialog and closes with Escape', async () => {
  renderDialog();
  expect(screen.getByRole('dialog', { name: 'Нова піца' })).toBeInTheDocument();
  await waitFor(() => expect(screen.getByLabelText('Посилання на зображення')).toHaveFocus());

  await userEvent.keyboard('{Escape}');
  expect(onClose).toHaveBeenCalledOnce();
});

test('names the edited pizza and cannot be closed while saving', async () => {
  vi.mocked(updatePizza).mockReturnValue(new Promise(() => {}));
  renderDialog(pepperoni);
  expect(screen.getByRole('dialog', { name: 'Редагування · Пепероні' })).toBeInTheDocument();

  await userEvent.type(screen.getByLabelText('Ціна, ₴'), '0{Enter}');
  await waitFor(() => expect(screen.getByRole('button', { name: 'Закрити' })).toBeDisabled());
  await userEvent.keyboard('{Escape}');

  expect(onClose).not.toHaveBeenCalled();
});
