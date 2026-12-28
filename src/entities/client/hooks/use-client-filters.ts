import { getClientFilterParams, getClientFilters } from '@/entities/client/lib/client-filters';
import type { ClientFilterParams, ClientFilters } from '@/entities/client/model/types';
import { type UrlFiltersState, useUrlFilters } from '@/shared/lib/use-url-filters';

interface ClientFiltersState extends UrlFiltersState<ClientFilters> {
  filterParams: ClientFilterParams;
}

export function useClientFilters(): ClientFiltersState {
  const { filters, isFiltered, changeFilter, resetFilters } = useUrlFilters<ClientFilters>(getClientFilters);

  const filterParams = getClientFilterParams(filters);

  return { filters, filterParams, isFiltered, changeFilter, resetFilters };
}
