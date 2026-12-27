import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '@tests/providers';

import { AdminFiltersDialog } from '@/pages/admins/ui/admin-filters-dialog';

const renderDialog = (path: string): void =>
  renderWithProviders(
    <AdminFiltersDialog
      resetCount={0}
      onReset={vi.fn()}
    />,
    path,
  );

test('shows how many filters are applied, without the search', () => {
  renderDialog('/admins?search=anna&orderId=5');

  expect(screen.getByRole('button', { name: 'Фільтри, застосовано: 1' })).toBeInTheDocument();
});

test('applies an id even when the window is closed right after typing', async () => {
  renderDialog('/admins');
  await userEvent.click(screen.getByRole('button', { name: 'Фільтри' }));
  const dialog = await screen.findByRole('dialog', { name: 'Фільтри' });

  await userEvent.type(within(dialog).getByLabelText('ID клієнта'), '7');
  await userEvent.click(within(dialog).getByRole('button', { name: 'Готово' }));

  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  expect(screen.getByRole('button', { name: 'Фільтри, застосовано: 1' })).toBeInTheDocument();
});

test('applies an id when the window is closed with Escape', async () => {
  renderDialog('/admins');
  await userEvent.click(screen.getByRole('button', { name: 'Фільтри' }));

  await userEvent.type(await screen.findByLabelText('ID клієнта'), '7{Escape}');

  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  expect(await screen.findByRole('button', { name: 'Фільтри, застосовано: 1' })).toBeInTheDocument();
});
