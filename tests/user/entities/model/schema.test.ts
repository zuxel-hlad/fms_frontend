import { personalDataSchema } from '@/entities/user/model/schema';

const values = { email: 'admin@hotbox.test', firstName: 'Марія', lastName: 'Савчук', phone: '+380503216587' };

const getMessages = (changed: Partial<typeof values>): string[] =>
  personalDataSchema.safeParse({ ...values, ...changed }).error?.issues.map((issue) => issue.message) ?? [];

test('requires every field', () => {
  expect(getMessages({ email: '', firstName: ' ', lastName: '', phone: '' })).toEqual([
    'form.emailRequired',
    'form.firstNameRequired',
    'form.lastNameRequired',
    'form.phoneRequired',
  ]);
});

test('rejects a malformed email and phone', () => {
  expect(getMessages({ email: 'admin', phone: '0503216587' })).toEqual(['form.emailInvalid', 'form.phoneInvalid']);
});

test('keeps only the personal data and cleans it', () => {
  const dirtyValues = {
    ...values,
    id: 1,
    email: 'Admin@HotBox.test',
    firstName: ' Марія ',
    phone: '+380 (50) 321-65-87',
  };

  expect(personalDataSchema.parse(dirtyValues)).toEqual(values);
});
