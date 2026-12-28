import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { getOrders } from '@/entities/order/api/order-api';
import type { Order, OrderListParams } from '@/entities/order/model/types';
import type { PagedData } from '@/shared/api';

export const ORDERS_QUERY_KEY = 'orders';

interface OrdersState {
  pagedOrders: PagedData<Order> | undefined;
  isOrdersFailed: boolean;
  isPreviousOrdersShown: boolean;
  ordersQueryKey: string;
  reloadOrders: () => void;
}

export function useOrders(params: OrderListParams): OrdersState {
  const {
    data: pagedOrders,
    isLoadingError: isOrdersFailed,
    isPlaceholderData: isPreviousOrdersShown,
    refetch,
  } = useQuery<PagedData<Order>>({
    queryKey: [ORDERS_QUERY_KEY, params],
    queryFn: () => getOrders(params),
    placeholderData: keepPreviousData,
  });

  const ordersQueryKey = ORDERS_QUERY_KEY;

  const reloadOrders = (): void => void refetch();

  return { pagedOrders, isOrdersFailed, isPreviousOrdersShown, ordersQueryKey, reloadOrders };
}
