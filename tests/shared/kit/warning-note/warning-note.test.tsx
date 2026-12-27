import { render, screen } from '@testing-library/react';

import { WarningNote } from '@/shared/kit';

test('shows the warning as a note', () => {
  render(<WarningNote>Увага</WarningNote>);

  expect(screen.getByRole('note')).toHaveTextContent('Увага');
});
