import { getPageItems } from '@/shared/kit/pagination/get-page-items';

const describePages = (currentPage: number, totalPages: number): string =>
  getPageItems(currentPage, totalPages)
    .map(({ page, hasGapBefore }) => (hasGapBefore ? `… ${page}` : page))
    .join(' ');

test.each([
  [1, 1, '1'],
  [2, 3, '1 2 3'],
  [1, 31, '1 2 … 31'],
  [15, 31, '1 … 14 15 16 … 31'],
  [31, 31, '1 … 30 31'],
])('page %i of %i is shown as "%s"', (currentPage, totalPages, expected) => {
  expect(describePages(currentPage, totalPages)).toBe(expected);
});
