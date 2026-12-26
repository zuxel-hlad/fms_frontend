import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { ActionButton } from '@/shared/kit';

test('is a 52px button that handles clicks', async () => {
  const handleClick = vi.fn<() => void>();
  render(
    <ActionButton
      className="w-full"
      onClick={handleClick}
    >
      Увійти
    </ActionButton>,
  );

  const button = screen.getByRole('button', { name: 'Увійти' });
  await userEvent.click(button);

  expect(button).toHaveClass('h-13', 'w-full');
  expect(handleClick).toHaveBeenCalledOnce();
});
