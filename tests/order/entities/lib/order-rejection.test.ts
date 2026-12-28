import { createResponseError } from '@tests/providers';

import { isOrderPartMissing, isPhoneRejected } from '@/entities/order/lib/order-rejection';

test.each([
  [createResponseError(400, ['primaryPhone must be a valid phone number']), true, false],
  [createResponseError(400, 'Pizza 7 not found'), false, true],
  [createResponseError(400, 'Extra ingredient not found'), false, true],
  [createResponseError(404, 'User not found'), false, true],
  [createResponseError(500, 'Internal server error'), false, false],
  [createResponseError(404, 'Order not found'), false, false],
  [new Error('offline'), false, false],
])('explains the rejection %#', (error, isPhone, isPart) => {
  expect(isPhoneRejected(error)).toBe(isPhone);
  expect(isOrderPartMissing(error)).toBe(isPart);
});
