import { bacon, olives } from '@tests/extra-ingredient/fixtures';

import { removeFromList, saveToList } from '@/entities/extra-ingredient/lib/extra-ingredient-list';

test('adds a new extra to the end and replaces a changed one in its place', () => {
  const pricierBacon = { ...bacon, price: 50 };

  expect(saveToList([bacon], olives)).toEqual([bacon, olives]);
  expect(saveToList([bacon, olives], pricierBacon)).toEqual([pricierBacon, olives]);
});

test('removes only the extra with the given id', () => {
  expect(removeFromList([bacon, olives], bacon.id)).toEqual([olives]);
  expect(removeFromList([bacon, olives])).toEqual([bacon, olives]);
});
