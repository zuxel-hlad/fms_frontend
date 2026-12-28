import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Address } from '@tests/address';
import { renderWithProviders } from '@tests/providers';

import { OrderFilterFields } from '@/pages/orders/ui/order-filter-fields';

const choose = async (field: string, option: string): Promise<void> => {
  await userEvent.click(screen.getByRole('button', { name: field }));
  await userEvent.click(await screen.findByRole('menuitemradio', { name: option }));
};

test('puts every filter into the address and returns to the first page', async () => {
  renderWithProviders(
    <>
      <OrderFilterFields />
      <Address />
    </>,
    '/orders?page=3',
  );

  await userEvent.type(screen.getByLabelText('ID'), '10428{Enter}');
  await userEvent.type(screen.getByLabelText('Дата від'), '2026-10-01{Enter}');
  await userEvent.type(screen.getByLabelText('Дата до'), '2026-10-10{Enter}');
  await choose('Статус Усі статуси', 'Оплачено');
  await choose('Тип оплати Усі типи', 'Готівка');

  expect(screen.getByRole('status', { hidden: true })).toHaveTextContent(
    '?orderId=10428&dateFrom=2026-10-01&dateTo=2026-10-10&status=PAID&paymentType=CASH_PAYMENT',
  );
});
