import { render, screen } from '@testing-library/react';

import { Logo } from '@/shared/kit';

test('grows on wide screens by default', () => {
  render(<Logo />);

  expect(screen.getByText('HotBox')).toHaveClass('lg:text-xl');
});

test('shows a caption under the name', () => {
  render(<Logo caption="Адмін-панель" />);

  expect(screen.getByText('Адмін-панель')).toBeInTheDocument();
});

test('accepts an extra class', () => {
  render(<Logo className="ml-2" />);

  expect(screen.getByText('HotBox')).toHaveClass('ml-2');
});
