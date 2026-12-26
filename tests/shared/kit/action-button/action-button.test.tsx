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

test('keeps its colour, spins and does not submit while loading', async () => {
  const handleSubmit = vi.fn<() => void>();
  render(
    <form onSubmit={handleSubmit}>
      <input aria-label="name" />
      <ActionButton
        type="submit"
        disabled
        isLoading
      >
        Входимо…
      </ActionButton>
    </form>,
  );

  const button = screen.getByRole('button', { name: 'Входимо…' });
  await userEvent.click(button);
  await userEvent.type(screen.getByLabelText('name'), '{Enter}');

  expect(button).toHaveAttribute('aria-disabled', 'true');
  expect(button).not.toHaveAttribute('disabled');
  expect(button.querySelector('.animate-spin')).toBeInTheDocument();
  expect(handleSubmit).not.toHaveBeenCalled();
});
