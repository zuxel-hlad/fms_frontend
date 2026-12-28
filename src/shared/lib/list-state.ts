import type { PagedData } from '@/shared/api';

interface ListStateParams {
  pagedData: PagedData<unknown> | undefined;
  page: number;
  isFiltered: boolean;
  isFailed: boolean;
  isPreviousShown: boolean;
}

interface ListState {
  lastPage: number;
  isPageMissing: boolean;
  isListFilled: boolean;
  isNothingFound: boolean;
  isListEmpty: boolean;
  isListLoading: boolean;
}

export const getListState = (params: ListStateParams): ListState => {
  const { pagedData, page, isFiltered, isFailed, isPreviousShown } = params;

  const lastPage = Math.max(pagedData?.totalPages ?? 1, 1);
  const isNoItemLoaded = pagedData?.totalElements === 0 && !isPreviousShown;
  const isListFilled = Boolean(pagedData?.content.length);

  return {
    lastPage,
    isPageMissing: Boolean(pagedData) && !isPreviousShown && page > lastPage,
    isListFilled,
    isNothingFound: isNoItemLoaded && isFiltered,
    isListEmpty: isNoItemLoaded && !isFiltered,
    isListLoading: !isListFilled && !isNoItemLoaded && !isFailed,
  };
};
