import { render, screen } from '@testing-library/react';

import { OrdersPage } from '@/pages/orders';

test('shows an empty section', () => {
  render(<OrdersPage />);

  expect(screen.getByRole('main')).toBeEmptyDOMElement();
});
