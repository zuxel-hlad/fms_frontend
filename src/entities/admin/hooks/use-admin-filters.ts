import { getAdminFilterParams, getAdminFilters } from '@/entities/admin/lib/admin-filters';
import type { AdminFilterParams, AdminFilters } from '@/entities/admin/model/types';
import { type UrlFiltersState, useUrlFilters } from '@/shared/lib/use-url-filters';

interface AdminFiltersState extends UrlFiltersState<AdminFilters> {
  filterParams: AdminFilterParams;
}

export function useAdminFilters(): AdminFiltersState {
  const { filters, isFiltered, changeFilter, resetFilters } = useUrlFilters<AdminFilters>(getAdminFilters);

  const filterParams = getAdminFilterParams(filters);

  return { filters, filterParams, isFiltered, changeFilter, resetFilters };
}
