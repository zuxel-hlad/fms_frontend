import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { IconButton } from '@/shared/kit';

test('is a 44px outlined button by default and handles clicks', async () => {
  const handleClick = vi.fn<() => void>();
  render(
    <IconButton
      aria-label="Кошик"
      onClick={handleClick}
    />,
  );

  const button = screen.getByRole('button', { name: 'Кошик' });
  await userEvent.click(button);

  expect(button).toHaveClass('size-11', 'border-border');
  expect(handleClick).toHaveBeenCalledOnce();
});

test('applies the size, variant and class name', () => {
  render(
    <IconButton
      aria-label="Кошик"
      size="sm"
      variant="ghost"
      className="ml-2"
    />,
  );

  const button = screen.getByRole('button', { name: 'Кошик' });

  expect(button).toHaveClass('size-10', 'ml-2');
  expect(button).not.toHaveClass('border-border');
});
