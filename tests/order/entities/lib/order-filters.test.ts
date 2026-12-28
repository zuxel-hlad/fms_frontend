import { getOrderFilterParams, getOrderFilters } from '@/entities/order/lib/order-filters';

const getParams = (search: string): unknown =>
  JSON.parse(JSON.stringify(getOrderFilterParams(getOrderFilters(new URLSearchParams(search)))));

test.each([
  ['', {}],
  ['search=%20%20&orderId=&status=&paymentType=&dateFrom=&dateTo=', {}],
  ['search=%20Олена%20', { search: 'Олена' }],
  ['search=(067)%20123-45', { search: '06712345' }],
  ['orderId=10428', { orderId: '10428' }],
  ['status=PAID&paymentType=CASH_PAYMENT', { status: 'PAID', paymentType: 'CASH_PAYMENT' }],
  ['orderId=0&status=LOST&paymentType=CARD&dateFrom=10.10.2026&dateTo=2026-02-31', {}],
])('turns "%s" into request parameters', (search, expected) => {
  expect(getParams(search)).toEqual(expected);
});

test('covers whole local days from the first to the last', () => {
  expect(getParams('dateFrom=2026-10-01&dateTo=2026-10-10')).toEqual({
    dateFrom: new Date(2026, 9, 1).toISOString(),
    dateTo: new Date(2026, 9, 10, 23, 59, 59, 999).toISOString(),
  });
});
