import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';

import { AddButton } from '@/shared/kit';

test('reports a click and exposes the button for focus', async () => {
  const ref = createRef<HTMLButtonElement>();
  const onClick = vi.fn();
  render(
    <AddButton
      ref={ref}
      onClick={onClick}
    >
      Add
    </AddButton>,
  );

  const button = screen.getByRole('button', { name: 'Add' });
  await userEvent.click(button);

  expect(onClick).toHaveBeenCalledOnce();
  expect(ref.current).toBe(button);
});
