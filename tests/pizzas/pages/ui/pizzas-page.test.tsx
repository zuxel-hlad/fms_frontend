import { screen, within } from '@testing-library/react';
import { createPagedPizzas, pepperoni } from '@tests/pizza/fixtures';
import { renderWithProviders } from '@tests/providers';

import { PizzasPage } from '@/pages/pizzas';

vi.mock('@/entities/pizza/api/pizza-api', () => ({
  getPizzas: vi.fn(() => Promise.resolve(createPagedPizzas([pepperoni]))),
}));

test('shows the pizzas', async () => {
  renderWithProviders(<PizzasPage />);

  expect(await within(screen.getByRole('main')).findByRole('table', { name: 'Піци' })).toBeInTheDocument();
});
