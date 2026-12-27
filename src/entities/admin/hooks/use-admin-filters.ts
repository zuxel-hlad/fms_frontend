import { useSearchParams } from 'react-router';

import { getAdminFilterParams, getAdminFilters } from '@/entities/admin/lib/admin-filters';
import type { AdminFilterParams, AdminFilters } from '@/entities/admin/model/types';
import { PAGE_PARAM } from '@/shared/lib/page-param';

interface AdminFiltersState {
  filters: AdminFilters;
  filterParams: AdminFilterParams;
  isFiltered: boolean;
  changeFilter: (name: keyof AdminFilters, value: string) => void;
  resetFilters: () => void;
}

export function useAdminFilters(): AdminFiltersState {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters = getAdminFilters(searchParams);

  const filterParams = getAdminFilterParams(filters);

  const isFiltered = Object.values(filters).some(Boolean);

  const changeFilter = (name: keyof AdminFilters, value: string): void => {
    const nextSearchParams = new URLSearchParams(searchParams);
    nextSearchParams.delete(PAGE_PARAM);
    nextSearchParams.delete(name);

    if (value) {
      nextSearchParams.set(name, value);
    }

    setSearchParams(nextSearchParams, { replace: true });
  };

  const resetFilters = (): void => setSearchParams({}, { replace: true });

  return { filters, filterParams, isFiltered, changeFilter, resetFilters };
}
