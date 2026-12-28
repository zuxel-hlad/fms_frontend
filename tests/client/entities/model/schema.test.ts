import { olena } from '@tests/client/fixtures';

import { clientSchema, getEditedClientSchema, newClientSchema } from '@/entities/client/model/schema';

const getErrors = (changes: object): (string | undefined)[] | undefined =>
  clientSchema.safeParse({ ...olena, ...changes }).error?.issues.map(({ message }) => message);

test.each([
  [{ username: ' ' }, 'form.firstNameRequired'],
  [{ email: 'olena' }, 'form.emailInvalid'],
  [{ phone: '067' }, 'form.phoneInvalid'],
])('rejects %o', (changes, error) => {
  expect(getErrors(changes)).toEqual([error]);
});

test('turns the email into lower case', () => {
  expect(clientSchema.parse({ ...olena, email: 'Olena@HotBox.test' }).email).toBe(olena.email);
});

test('accepts a client without a phone and cleans the phone', () => {
  expect(getErrors({ phone: '' })).toBeUndefined();
  expect(clientSchema.parse({ ...olena, phone: '+380 (67) 123-45-67' }).phone).toBe('+380671234567');
});

test.each([
  ['', 'auth.passwordRequired'],
  ['short', 'form.minLength'],
])('rejects the password "%s" of a new client only', (password, error) => {
  const values = { ...olena, password };

  expect(newClientSchema.safeParse(values).error?.issues.map(({ message }) => message)).toEqual([error]);
  expect(getEditedClientSchema(olena.bonuses).safeParse(values).success).toBe(true);
});

test.each([
  [-50, undefined],
  [0, undefined],
  [2_147_483_647, undefined],
  [-20, ['form.nonNegativeInteger']],
  [1.5, ['form.nonNegativeInteger']],
  [2_147_483_648, ['form.nonNegativeInteger']],
  [NaN, ['form.nonNegativeInteger']],
])('checks the bonuses %s of a client who has -50', (bonuses, errors) => {
  const { error } = getEditedClientSchema(-50).safeParse({ ...olena, bonuses, password: '' });

  expect(error?.issues.map(({ message }) => message)).toEqual(errors);
});
