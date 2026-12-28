import { extraIngredientSchema } from '@/entities/extra-ingredient/model/schema';

const valid = { nameUa: 'Бекон', nameEn: 'Bacon', calories: 0, price: 1 };

const getMessages = (values: object): string[] | undefined =>
  extraIngredientSchema.safeParse({ ...valid, ...values }).error?.issues.map(({ message }) => message);

test('accepts the smallest numbers and trims the names', () => {
  expect(extraIngredientSchema.parse({ ...valid, nameUa: ' Бекон ' })).toEqual(valid);
});

test.each([
  [{ nameUa: ' ' }, 'form.nameUaRequired'],
  [{ nameEn: '' }, 'form.nameEnRequired'],
  [{ calories: NaN }, 'form.nonNegativeInteger'],
  [{ calories: -1 }, 'form.nonNegativeInteger'],
  [{ calories: 1.5 }, 'form.nonNegativeInteger'],
  [{ calories: undefined }, 'form.nonNegativeInteger'],
  [{ price: NaN }, 'form.positiveInteger'],
  [{ price: 0 }, 'form.positiveInteger'],
  [{ price: 10.5 }, 'form.positiveInteger'],
  [{ price: 2_147_483_648 }, 'form.positiveInteger'],
])('rejects %o', (values, message) => {
  expect(getMessages(values)).toContain(message);
});
