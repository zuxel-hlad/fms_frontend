import { olena } from '@tests/client/fixtures';

import { clientSchema, editedClientSchema, newClientSchema } from '@/entities/client/model/schema';

const getErrors = (changes: object): (string | undefined)[] | undefined =>
  clientSchema.safeParse({ ...olena, ...changes }).error?.issues.map(({ message }) => message);

test.each([
  [{ username: ' ' }, 'form.firstNameRequired'],
  [{ email: 'olena' }, 'form.emailInvalid'],
  [{ phone: '067' }, 'form.phoneInvalid'],
  [{ bonuses: -1 }, 'form.nonNegativeInteger'],
  [{ bonuses: 1.5 }, 'form.nonNegativeInteger'],
  [{ bonuses: NaN }, 'form.nonNegativeInteger'],
  [{ bonuses: 2_147_483_648 }, 'form.nonNegativeInteger'],
])('rejects %o', (changes, error) => {
  expect(getErrors(changes)).toEqual([error]);
});

test('turns the email into lower case', () => {
  expect(clientSchema.parse({ ...olena, email: 'Olena@HotBox.test' }).email).toBe(olena.email);
});

test('accepts a client without a phone or bonuses and cleans the phone', () => {
  expect(getErrors({ phone: '', bonuses: 0 })).toBeUndefined();
  expect(getErrors({ bonuses: 2_147_483_647 })).toBeUndefined();
  expect(clientSchema.parse({ ...olena, phone: '+380 (67) 123-45-67' }).phone).toBe('+380671234567');
});

test.each([
  ['', 'auth.passwordRequired'],
  ['short', 'form.minLength'],
])('rejects the password "%s" of a new client only', (password, error) => {
  const values = { ...olena, password };

  expect(newClientSchema.safeParse(values).error?.issues.map(({ message }) => message)).toEqual([error]);
  expect(editedClientSchema.safeParse(values).success).toBe(true);
});
