import { createResponseError } from '@tests/providers';

import { getRejectedClientField } from '@/entities/client/lib/get-rejected-client-field';

test.each([
  [422, 'Username has been taken', { name: 'username', message: 'client.usernameTaken' }],
  [422, 'Email has been taken', { name: 'email', message: 'form.emailTaken' }],
  [400, ['phone must be a valid phone number'], { name: 'phone', message: 'form.phoneInvalid' }],
  [404, 'User not found', undefined],
])('finds the field of a %i answer "%s"', (status, message, field) => {
  expect(getRejectedClientField(createResponseError(status, message))).toEqual(field);
});
