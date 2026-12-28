import { admin } from '@tests/session';

import { getInitials } from '@/entities/user';

test('takes the first letters of the first and last name in capitals', () => {
  expect(getInitials({ ...admin, firstName: 'марія', lastName: 'савчук' })).toBe('МС');
});
