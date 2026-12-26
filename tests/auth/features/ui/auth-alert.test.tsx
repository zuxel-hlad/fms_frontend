import { render, screen } from '@testing-library/react';

import { AuthAlert } from '@/features/auth/ui/auth-alert';

test('announces the message', () => {
  render(<AuthAlert message="Failed" />);

  expect(screen.getByRole('alert')).toHaveTextContent('Failed');
});

test('shows nothing without a message', () => {
  const { container } = render(<AuthAlert message="" />);

  expect(container).toBeEmptyDOMElement();
});
