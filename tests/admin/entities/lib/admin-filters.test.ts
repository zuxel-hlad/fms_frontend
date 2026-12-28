import { getAdminFilterParams, getAdminFilters } from '@/entities/admin/lib/admin-filters';

const getParams = (search: string): unknown =>
  JSON.parse(JSON.stringify(getAdminFilterParams(getAdminFilters(new URLSearchParams(search)))));

test.each([
  ['', {}],
  ['search=%20%20&orderId=&userId=', {}],
  ['search=%20Anna%20&orderId=12&userId=7', { search: 'Anna', orderId: '12', userId: '7' }],
  ['orderId=0&userId=1.5', {}],
  ['orderId=999999999&userId=1000000000', { orderId: '999999999' }],
])('turns "%s" into request parameters', (search, expected) => {
  expect(getParams(search)).toEqual(expected);
});

test.each([
  ['+380 (67) 123-45-67', '+380671234567'],
  ['anna-maria 2', 'anna-maria 2'],
  ['-', '-'],
])('searches "%s" as "%s"', (typed, expected) => {
  expect(getAdminFilterParams({ search: typed, orderId: '', userId: '' }).search).toBe(expected);
});
