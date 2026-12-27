export const PAGE_PARAM = 'page';

const FIRST_PAGE = 1;

const POSITIVE_INTEGER = /^[1-9]\d{0,5}$/;

export const getPage = (searchParams: URLSearchParams): number => {
  const page = searchParams.get(PAGE_PARAM) ?? '';

  return POSITIVE_INTEGER.test(page) ? Number(page) : FIRST_PAGE;
};

export const getPageSearch = (searchParams: URLSearchParams, page: number): string => {
  const pageSearchParams = new URLSearchParams(searchParams);
  pageSearchParams.set(PAGE_PARAM, String(page));

  return pageSearchParams.toString();
};
