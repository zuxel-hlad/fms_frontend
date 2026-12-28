import { normalizeSearch } from '@/shared/lib/normalize-search';

test.each([
  [' anna ', 'anna'],
  ['+380 (67) 123-45', '+3806712345'],
  ['anna-maria 2', 'anna-maria 2'],
  ['  ', ''],
])('turns "%s" into "%s"', (search, normalized) => {
  expect(normalizeSearch(search)).toBe(normalized);
});
