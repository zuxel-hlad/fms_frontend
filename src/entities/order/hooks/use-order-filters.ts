import { getOrderFilterParams, getOrderFilters } from '@/entities/order/lib/order-filters';
import type { OrderFilterParams, OrderFilters } from '@/entities/order/model/types';
import { type UrlFiltersState, useUrlFilters } from '@/shared/lib/use-url-filters';

interface OrderFiltersState extends UrlFiltersState<OrderFilters> {
  filterParams: OrderFilterParams;
}

export function useOrderFilters(): OrderFiltersState {
  const { filters, isFiltered, changeFilter, resetFilters } = useUrlFilters<OrderFilters>(getOrderFilters);

  const filterParams = getOrderFilterParams(filters);

  return { filters, filterParams, isFiltered, changeFilter, resetFilters };
}
