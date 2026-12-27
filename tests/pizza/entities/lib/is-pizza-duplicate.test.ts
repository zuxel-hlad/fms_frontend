import { createResponseError } from '@tests/providers';

import { isPizzaDuplicate } from '@/entities/pizza/lib/is-pizza-duplicate';

test.each([
  [createResponseError(409, 'already exist'), true],
  [createResponseError(400, 'already exist'), false],
  [new Error('offline'), false],
])('%s is a duplicate: %s', (error, expected) => {
  expect(isPizzaDuplicate(error)).toBe(expected);
});
