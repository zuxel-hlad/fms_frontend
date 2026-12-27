interface PageItem {
  page: number;
  hasGapBefore: boolean;
}

export const getPageItems = (currentPage: number, totalPages: number): PageItem[] => {
  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);
  const visiblePages = pages.filter((page) => page === 1 || page === totalPages || Math.abs(page - currentPage) <= 1);

  return visiblePages.map((page, index) => ({ page, hasGapBefore: index > 0 && page - visiblePages[index - 1] > 1 }));
};
