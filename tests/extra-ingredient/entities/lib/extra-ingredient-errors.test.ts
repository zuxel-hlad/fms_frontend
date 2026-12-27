import { createResponseError } from '@tests/extra-ingredient/fixtures';

import {
  isExtraIngredientDuplicate,
  isExtraIngredientMissing,
} from '@/entities/extra-ingredient/lib/extra-ingredient-errors';

test('tells a duplicate from other rejected values', () => {
  expect(isExtraIngredientDuplicate(createResponseError(400, 'Extra ingredient already exist.'))).toBe(true);
  expect(isExtraIngredientDuplicate(createResponseError(400, ['price must be a number']))).toBe(false);
  expect(isExtraIngredientDuplicate(new Error('Extra ingredient already exist.'))).toBe(false);
});

test('recognizes an extra that no longer exists', () => {
  expect(isExtraIngredientMissing(createResponseError(404, 'Ingredient not found'))).toBe(true);
  expect(isExtraIngredientMissing(createResponseError(500, 'Internal server error'))).toBe(false);
});
