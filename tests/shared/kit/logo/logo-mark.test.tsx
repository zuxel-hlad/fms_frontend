import { render } from '@testing-library/react';

import { LogoMark } from '@/shared/kit/logo/logo-mark';

test('is hidden from screen readers and accepts a class name', () => {
  const { container } = render(<LogoMark className="size-8" />);

  expect(container.firstChild).toHaveAttribute('aria-hidden', 'true');
  expect(container.firstChild).toHaveClass('size-8');
});
