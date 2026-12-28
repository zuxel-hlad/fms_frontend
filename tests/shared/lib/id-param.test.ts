import { getIdParam } from '@/shared/lib/id-param';

test.each([
  ['orderId=7', '7'],
  ['', ''],
  ['orderId=0', ''],
  ['orderId=1.5', ''],
  ['orderId=1234567890', ''],
])('reads the id from "%s"', (search, id) => {
  expect(getIdParam(new URLSearchParams(search), 'orderId')).toBe(id);
});
