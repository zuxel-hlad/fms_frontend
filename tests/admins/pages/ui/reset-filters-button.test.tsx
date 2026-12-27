import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '@tests/providers';

import { ResetFiltersButton } from '@/pages/admins/ui/reset-filters-button';

test.each([
  [true, 1],
  [false, 0],
])('when filtered is %s, resets %i times', async (isFiltered, resetTimes) => {
  const onReset = vi.fn();
  renderWithProviders(
    <ResetFiltersButton
      isFiltered={isFiltered}
      onReset={onReset}
    />,
  );

  await userEvent.click(screen.getByRole('button', { name: 'Скинути' }), { pointerEventsCheck: 0 });

  expect(onReset).toHaveBeenCalledTimes(resetTimes);
});
