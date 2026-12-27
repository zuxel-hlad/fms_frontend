import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { getPizzas } from '@/entities/pizza/api/pizza-api';
import type { Pizza, PizzaListParams } from '@/entities/pizza/model/types';
import type { PagedData } from '@/shared/api';

export const PIZZAS_QUERY_KEY = 'pizzas';

interface PizzasState {
  pagedPizzas: PagedData<Pizza> | undefined;
  isPizzasFailed: boolean;
  isPreviousPizzasShown: boolean;
  pizzasQueryKey: string;
  reloadPizzas: () => void;
}

export function usePizzas(params: PizzaListParams): PizzasState {
  const {
    data: pagedPizzas,
    isLoadingError: isPizzasFailed,
    isPlaceholderData: isPreviousPizzasShown,
    refetch,
  } = useQuery<PagedData<Pizza>>({
    queryKey: [PIZZAS_QUERY_KEY, params],
    queryFn: () => getPizzas(params),
    placeholderData: keepPreviousData,
  });

  const pizzasQueryKey = PIZZAS_QUERY_KEY;

  const reloadPizzas = (): void => void refetch();

  return { pagedPizzas, isPizzasFailed, isPreviousPizzasShown, pizzasQueryKey, reloadPizzas };
}
