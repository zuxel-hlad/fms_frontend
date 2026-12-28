import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '@tests/providers';

import { SelectField } from '@/shared/kit';

test('is named by its label and value, and reports the chosen option', async () => {
  const onSelect = vi.fn();
  renderWithProviders(
    <SelectField
      label="Size"
      value=""
      options={[
        { value: '', label: 'Any' },
        { value: 'big', label: 'Big' },
      ]}
      onSelect={onSelect}
    />,
  );

  await userEvent.click(screen.getByRole('button', { name: 'Size Any' }));
  expect(await screen.findByRole('menuitemradio', { name: 'Any' })).toBeChecked();
  await userEvent.click(screen.getByRole('menuitemradio', { name: 'Big' }));

  expect(onSelect.mock.calls[0][0]).toBe('big');
});
