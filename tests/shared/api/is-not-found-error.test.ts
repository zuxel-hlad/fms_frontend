import { createResponseError } from '@tests/providers';

import { isNotFoundError } from '@/shared/api';

test('tells a missing record from other failures', () => {
  expect(isNotFoundError(createResponseError(404, 'Not found'))).toBe(true);
  expect(isNotFoundError(createResponseError(500, 'Internal server error'))).toBe(false);
  expect(isNotFoundError(new Error('404'))).toBe(false);
});
