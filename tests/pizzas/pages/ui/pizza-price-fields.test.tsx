import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Address } from '@tests/address';
import { renderWithProviders } from '@tests/providers';

import { PizzaPriceFields } from '@/pages/pizzas/ui/pizza-price-fields';

test('filters by the price range', async () => {
  renderWithProviders(
    <>
      <PizzaPriceFields />
      <Address />
    </>,
    '/pizzas?priceMin=10',
  );
  expect(screen.getByLabelText('Ціна від, ₴')).toHaveValue('10');

  await userEvent.type(screen.getByLabelText('Ціна від, ₴'), '0');
  await userEvent.type(screen.getByLabelText('Ціна до, ₴'), '300');

  await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('?priceMin=100&priceMax=300'));
});
