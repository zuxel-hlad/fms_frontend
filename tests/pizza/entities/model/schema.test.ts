import { pizzaSchema } from '@/entities/pizza/model/schema';

const valid = {
  imgUrl: '',
  nameUa: 'Діабло',
  nameEn: 'Diablo',
  calories: 0,
  price: 1,
  ingredients: [
    { id: 5, nameUa: 'Сир', nameEn: 'Cheese' },
    { nameUa: 'Перець', nameEn: 'Pepper' },
  ],
};

const getMessages = (values: object): string[] | undefined =>
  pizzaSchema.safeParse({ ...valid, ...values }).error?.issues.map(({ message }) => message);

test('keeps the ids of the ingredients and drops the unknown keys', () => {
  expect(pizzaSchema.parse({ ...valid, id: 1, favoritesCount: 3 })).toEqual(valid);
});

test('trims the image link', () => {
  expect(pizzaSchema.parse({ ...valid, imgUrl: ' https://cdn.test/a.png ' }).imgUrl).toBe('https://cdn.test/a.png');
});

test.each([
  [{ imgUrl: 'pizza.png' }, 'pizza.imgUrlInvalid'],
  [{ imgUrl: 'javascript:alert(1)' }, 'pizza.imgUrlInvalid'],
  [{ price: 0 }, 'form.positiveInteger'],
  [{ ingredients: [{ nameUa: ' ', nameEn: 'Cheese' }] }, 'form.nameUaRequired'],
  [{ ingredients: [{ nameUa: 'Сир', nameEn: '' }] }, 'form.nameEnRequired'],
])('rejects %o', (values, message) => {
  expect(getMessages(values)).toEqual([message]);
});
