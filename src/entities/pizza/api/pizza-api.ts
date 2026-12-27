import type { AxiosRequestConfig } from 'axios';

import type { Pizza, PizzaListParams, PizzaValues } from '@/entities/pizza/model/types';
import { apiRequest, interceptedApiRequest, type PagedData } from '@/shared/api';

export const getPizzas = (params: PizzaListParams): Promise<PagedData<Pizza>> => {
  const config: AxiosRequestConfig = {
    method: 'GET',
    url: '/pizza',
    params,
  };

  return apiRequest<PagedData<Pizza>>(config);
};

export const createPizza = (data: PizzaValues): Promise<Pizza> => {
  const config: AxiosRequestConfig = {
    method: 'POST',
    url: '/pizza/create',
    data,
  };

  return interceptedApiRequest<Pizza>(config);
};

export const updatePizza = (id: number, data: PizzaValues): Promise<Pizza> => {
  const config: AxiosRequestConfig = {
    method: 'PUT',
    url: `/pizza/update/${id}`,
    data,
  };

  return interceptedApiRequest<Pizza>(config);
};

export const deletePizza = (id: number): Promise<void> => {
  const config: AxiosRequestConfig = {
    method: 'DELETE',
    url: `/pizza/delete/${id}`,
  };

  return interceptedApiRequest<void>(config);
};
