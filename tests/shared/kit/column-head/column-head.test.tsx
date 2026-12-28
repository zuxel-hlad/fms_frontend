import { render, screen } from '@testing-library/react';

import { ColumnHead } from '@/shared/kit';

test('names the column', () => {
  render(
    <table>
      <thead>
        <tr>
          <ColumnHead className="pl-4">Email</ColumnHead>
        </tr>
      </thead>
    </table>,
  );

  expect(screen.getByRole('columnheader', { name: 'Email' })).toHaveClass('pl-4', 'uppercase');
});
