import { useSearchParams } from 'react-router';

import { PAGE_PARAM } from '@/shared/lib/page-param';

export interface UrlFiltersState<Filters extends object> {
  filters: Filters;
  isFiltered: boolean;
  changeFilter: (name: keyof Filters & string, value: string) => void;
  resetFilters: () => void;
}

export function useUrlFilters<Filters extends object>(
  getFilters: (searchParams: URLSearchParams) => Filters,
): UrlFiltersState<Filters> {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters = getFilters(searchParams);

  const isFiltered = Object.values(filters).some(Boolean);

  const changeFilter = (name: keyof Filters & string, value: string): void => {
    const nextSearchParams = new URLSearchParams(searchParams);
    nextSearchParams.delete(PAGE_PARAM);
    nextSearchParams.delete(name);

    if (value) {
      nextSearchParams.set(name, value);
    }

    setSearchParams(nextSearchParams, { replace: true });
  };

  const resetFilters = (): void => setSearchParams({}, { replace: true });

  return { filters, isFiltered, changeFilter, resetFilters };
}
