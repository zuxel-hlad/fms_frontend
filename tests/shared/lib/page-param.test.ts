import { getPage, getPageSearch } from '@/shared/lib/page-param';

test.each([
  ['', 1],
  ['page=4', 4],
  ['page=0', 1],
  ['page=-2', 1],
  ['page=1.5', 1],
  ['page=abc', 1],
])('reads the page from "%s"', (search, expected) => {
  expect(getPage(new URLSearchParams(search))).toBe(expected);
});

test('changes the page without touching the other parameters', () => {
  const searchParams = new URLSearchParams('search=anna&page=1');

  expect(getPageSearch(searchParams, 2)).toBe('search=anna&page=2');
  expect(searchParams.get('page')).toBe('1');
});
