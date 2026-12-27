import { fireEvent, render } from '@testing-library/react';
import { pepperoni } from '@tests/pizza/fixtures';

import { PizzaPhoto } from '@/pages/pizzas/ui/pizza-photo';

test('shows the photo', () => {
  const { container } = render(<PizzaPhoto imgUrl={pepperoni.imgUrl} />);

  expect(container.querySelector('img')).toHaveAttribute('src', pepperoni.imgUrl);
});

test('shows an icon without a photo', () => {
  const { container } = render(<PizzaPhoto imgUrl="" />);

  expect(container.querySelector('img')).not.toBeInTheDocument();
  expect(container.querySelector('svg')).toBeInTheDocument();
});

test('shows an icon instead of a broken photo and tries the next link', () => {
  const { container, rerender } = render(<PizzaPhoto imgUrl="https://cdn.test/missing.png" />);

  fireEvent.error(container.querySelector('img') as HTMLImageElement);
  expect(container.querySelector('img')).not.toBeInTheDocument();
  expect(container.querySelector('svg')).toBeInTheDocument();

  rerender(<PizzaPhoto imgUrl={pepperoni.imgUrl} />);
  expect(container.querySelector('img')).toHaveAttribute('src', pepperoni.imgUrl);
});
