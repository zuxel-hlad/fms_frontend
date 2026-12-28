import type { AxiosRequestConfig } from 'axios';

import type { Order, OrderChanges, OrderListParams, OrderRequest } from '@/entities/order/model/types';
import { interceptedApiRequest, type PagedData } from '@/shared/api';

export const getOrders = (params: OrderListParams): Promise<PagedData<Order>> => {
  const config: AxiosRequestConfig = {
    method: 'GET',
    url: '/order/list',
    params,
  };

  return interceptedApiRequest<PagedData<Order>>(config);
};

export const updateOrder = (id: number, data: OrderChanges): Promise<Order> => {
  const config: AxiosRequestConfig = {
    method: 'PUT',
    url: `/order/update/${id}`,
    data,
  };

  return interceptedApiRequest<Order>(config);
};

export const createOrder = (data: OrderRequest): Promise<Order> => {
  const config: AxiosRequestConfig = {
    method: 'POST',
    url: '/order/create',
    data,
  };

  return interceptedApiRequest<Order>(config);
};
