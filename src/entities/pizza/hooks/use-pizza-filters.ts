import { getPizzaFilterParams, getPizzaFilters } from '@/entities/pizza/lib/pizza-filters';
import type { PizzaFilterParams, PizzaFilters } from '@/entities/pizza/model/types';
import { type UrlFiltersState, useUrlFilters } from '@/shared/lib/use-url-filters';

interface PizzaFiltersState extends UrlFiltersState<PizzaFilters> {
  filterParams: PizzaFilterParams;
}

export function usePizzaFilters(): PizzaFiltersState {
  const { filters, isFiltered, changeFilter, resetFilters } = useUrlFilters<PizzaFilters>(getPizzaFilters);

  const filterParams = getPizzaFilterParams(filters);

  return { filters, filterParams, isFiltered, changeFilter, resetFilters };
}
