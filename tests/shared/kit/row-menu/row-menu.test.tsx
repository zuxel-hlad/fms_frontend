import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '@tests/providers';

import { RowMenu } from '@/shared/kit';
import { DropdownMenuItem } from '@/shared/ui/dropdown-menu';

test('opens its items by the named button', async () => {
  renderWithProviders(
    <RowMenu label="Actions">
      <DropdownMenuItem>Copy</DropdownMenuItem>
    </RowMenu>,
  );
  expect(screen.queryByRole('menuitem')).not.toBeInTheDocument();

  await userEvent.click(screen.getByRole('button', { name: 'Actions' }));

  expect(await screen.findByRole('menuitem', { name: 'Copy' })).toBeInTheDocument();
});
