import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '@tests/providers';

import { RowMenu, SelectItems } from '@/shared/kit';

test('marks the current option, reports the chosen one and closes the menu', async () => {
  const onSelect = vi.fn();
  renderWithProviders(
    <RowMenu label="Size">
      <SelectItems
        value="small"
        options={[
          { value: 'small', label: 'Small' },
          { value: 'big', label: 'Big' },
        ]}
        onSelect={onSelect}
      />
    </RowMenu>,
  );

  await userEvent.click(screen.getByRole('button', { name: 'Size' }));
  expect(await screen.findByRole('menuitemradio', { name: 'Small' })).toBeChecked();
  await userEvent.click(screen.getByRole('menuitemradio', { name: 'Big' }));

  expect(onSelect.mock.calls[0][0]).toBe('big');
  expect(screen.queryByRole('menuitemradio')).not.toBeInTheDocument();
});
