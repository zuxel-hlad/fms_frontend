import { getListState } from '@/shared/lib/list-state';

const createPage = (content: number[], totalElements: number): Parameters<typeof getListState>[0]['pagedData'] => ({
  content,
  pageNumber: 1,
  pageSize: 8,
  totalPages: Math.ceil(totalElements / 8),
  totalElements,
  prevPage: false,
  nextPage: false,
});

const params = { pagedData: undefined, page: 1, isFiltered: false, isFailed: false, isPreviousShown: false };

const nothing = {
  lastPage: 1,
  isPageMissing: false,
  isListFilled: false,
  isNothingFound: false,
  isListEmpty: false,
  isListLoading: false,
};

test.each([
  ['the first loading', {}, { isListLoading: true }],
  ['a failed loading', { isFailed: true }, {}],
  ['a filled list', { pagedData: createPage([1], 1) }, { isListFilled: true }],
  ['the last page', { pagedData: createPage([9], 9), page: 2 }, { lastPage: 2, isListFilled: true }],
  [
    'a missing page',
    { pagedData: createPage([], 9), page: 3 },
    { lastPage: 2, isPageMissing: true, isListLoading: true },
  ],
  ['an empty list', { pagedData: createPage([], 0) }, { isListEmpty: true }],
  ['an empty search', { pagedData: createPage([], 0), isFiltered: true }, { isNothingFound: true }],
  ['loading after an empty search', { pagedData: createPage([], 0), isPreviousShown: true }, { isListLoading: true }],
])('describes %s', (_, changes, expected) => {
  expect(getListState({ ...params, ...changes })).toEqual({ ...nothing, ...expected });
});
