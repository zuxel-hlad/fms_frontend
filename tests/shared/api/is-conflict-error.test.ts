import { createResponseError } from '@tests/providers';

import { isConflictError } from '@/shared/api';

test('tells a conflict from other failures', () => {
  expect(isConflictError(createResponseError(409, 'Conflict'))).toBe(true);
  expect(isConflictError(createResponseError(404, 'Not found'))).toBe(false);
  expect(isConflictError(new Error('409'))).toBe(false);
});
