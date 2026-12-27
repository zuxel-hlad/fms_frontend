import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '@tests/providers';

import { PizzaFilters } from '@/pages/pizzas/ui/pizza-filters';

test('clears every field, even one that is not applied yet', async () => {
  renderWithProviders(<PizzaFilters />, '/pizzas?priceMin=100&sort=likes-desc');
  const filters = within(screen.getByRole('search'));
  const reset = filters.getByRole('button', { name: 'Скинути' });

  await userEvent.type(filters.getByRole('searchbox', { name: 'Пошук' }), 'діабло');
  await userEvent.click(reset);

  expect(filters.getByRole('searchbox', { name: 'Пошук' })).toHaveValue('');
  expect(filters.getByLabelText('Ціна від, ₴')).toHaveValue('');
  expect(filters.getByRole('button', { name: 'Сортування Спочатку нові' })).toBeInTheDocument();
  await waitFor(() => expect(reset).toHaveAttribute('aria-disabled', 'true'));
});

test('offers the price and the sorting in the window, without counting the search', async () => {
  renderWithProviders(<PizzaFilters />, '/pizzas?search=a&priceMin=100&sort=likes-desc');

  await userEvent.click(screen.getByRole('button', { name: 'Фільтри, застосовано: 2' }));
  const dialog = within(await screen.findByRole('dialog', { name: 'Фільтри' }));

  expect(dialog.getByLabelText('Ціна від, ₴')).toHaveValue('100');
  expect(dialog.getByRole('button', { name: 'Сортування Більше лайків' })).toBeInTheDocument();
});
