import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '@tests/providers';

import { FiltersDialog } from '@/shared/kit';

test('counts the applied filters, resets them and closes', async () => {
  const onReset = vi.fn();
  renderWithProviders(
    <FiltersDialog
      isFiltered
      activeCount={2}
      onReset={onReset}
    >
      <p>fields</p>
    </FiltersDialog>,
  );

  await userEvent.click(screen.getByRole('button', { name: 'Фільтри, застосовано: 2' }));
  const dialog = within(await screen.findByRole('dialog', { name: 'Фільтри' }));
  expect(dialog.getByText('fields')).toBeInTheDocument();

  await userEvent.click(dialog.getByRole('button', { name: 'Скинути' }));
  expect(onReset).toHaveBeenCalledOnce();

  await userEvent.click(dialog.getByRole('button', { name: 'Готово' }));
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
});
