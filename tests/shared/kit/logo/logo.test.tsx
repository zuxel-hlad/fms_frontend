import { render, screen } from '@testing-library/react';

import { Logo } from '@/shared/kit';

test('grows on wide screens by default', () => {
  render(<Logo />);

  expect(screen.getByText('HotBox')).toHaveClass('lg:text-xl');
});

test('keeps its size on wide screens when small', () => {
  render(
    <Logo
      size="sm"
      className="ml-2"
    />,
  );

  expect(screen.getByText('HotBox')).toHaveClass('ml-2');
  expect(screen.getByText('HotBox')).not.toHaveClass('lg:text-xl');
});
