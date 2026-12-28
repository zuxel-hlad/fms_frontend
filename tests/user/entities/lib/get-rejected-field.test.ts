import { AxiosError, type AxiosResponse } from 'axios';

import { getRejectedField } from '@/entities/user/lib/get-rejected-field';

const createError = (status: number, message?: string | string[]): AxiosError =>
  new AxiosError('rejected', undefined, undefined, undefined, { status, data: { message } } as AxiosResponse);

test('finds the field that the backend rejected', () => {
  expect(getRejectedField(createError(422, 'Email has been taken'))).toEqual({
    name: 'email',
    message: 'form.emailTaken',
  });
  expect(getRejectedField(createError(400, ['phone must be a valid phone number']))).toEqual({
    name: 'phone',
    message: 'form.phoneInvalid',
  });
});

test.each([createError(400, ['lastName should not be empty']), createError(500), new Error('Network Error')])(
  'finds no field in %s',
  (error) => {
    expect(getRejectedField(error)).toBeUndefined();
  },
);
