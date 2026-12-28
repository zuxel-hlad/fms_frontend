import { createResponseError } from '@tests/providers';

import { isExtraIngredientDuplicate } from '@/entities/extra-ingredient/lib/extra-ingredient-errors';

test('tells a duplicate from other rejected values', () => {
  expect(isExtraIngredientDuplicate(createResponseError(400, 'Extra ingredient already exist.'))).toBe(true);
  expect(isExtraIngredientDuplicate(createResponseError(400, ['price must be a number']))).toBe(false);
  expect(isExtraIngredientDuplicate(new Error('Extra ingredient already exist.'))).toBe(false);
});
