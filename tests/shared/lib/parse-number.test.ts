import { parseNumber } from '@/shared/lib/parse-number';

test.each([
  ['45', 45],
  [45, 45],
  ['', NaN],
  [' ', NaN],
  ['abc', NaN],
])('reads "%s" as %d', (value, expected) => {
  expect(parseNumber(value)).toBe(expected);
});
