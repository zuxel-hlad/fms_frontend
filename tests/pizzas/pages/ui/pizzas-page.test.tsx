import { render, screen } from '@testing-library/react';

import { PizzasPage } from '@/pages/pizzas';

test('shows an empty section', () => {
  render(<PizzasPage />);

  expect(screen.getByRole('main')).toBeEmptyDOMElement();
});
