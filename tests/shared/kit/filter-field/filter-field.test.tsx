import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '@tests/providers';

import { FilterField } from '@/shared/kit';

test('applies the typed text on leaving the field', async () => {
  const onApply = vi.fn();
  renderWithProviders(
    <FilterField
      label="Search"
      value=""
      onApply={onApply}
    />,
  );

  await userEvent.type(screen.getByRole('searchbox', { name: 'Search' }), 'anna');
  expect(onApply).not.toHaveBeenCalled();
  await userEvent.tab();

  expect(onApply).toHaveBeenCalledExactlyOnceWith('anna');
});

test('takes only digits without leading zeros for a whole number', async () => {
  renderWithProviders(
    <FilterField
      kind="integer"
      label="Order"
      value=""
      onApply={vi.fn()}
    />,
  );

  await userEvent.type(screen.getByLabelText('Order'), 'a0-12b3');

  expect(screen.getByLabelText('Order')).toHaveValue('123');
});

test('applies a whole date', async () => {
  const onApply = vi.fn();
  renderWithProviders(
    <FilterField
      kind="date"
      label="Day"
      value=""
      onApply={onApply}
    />,
  );

  await userEvent.type(screen.getByLabelText('Day'), '2026-10-09');
  await userEvent.tab();

  expect(onApply).toHaveBeenCalledExactlyOnceWith('2026-10-09');
});

test('clears the field at once and returns the focus to it', async () => {
  const onApply = vi.fn();
  renderWithProviders(
    <FilterField
      label="Search"
      value="anna"
      onApply={onApply}
    />,
  );

  await userEvent.click(screen.getByRole('button', { name: 'Очистити поле «Search»' }));

  expect(onApply).toHaveBeenCalledExactlyOnceWith('');
  expect(screen.getByRole('searchbox', { name: 'Search' })).toHaveValue('');
  expect(screen.getByRole('searchbox', { name: 'Search' })).toHaveFocus();
  expect(screen.queryByRole('button')).not.toBeInTheDocument();
});
