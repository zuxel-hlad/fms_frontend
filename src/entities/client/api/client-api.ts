import type { AxiosRequestConfig } from 'axios';

import type { Client, ClientChanges, ClientListParams } from '@/entities/client/model/types';
import { interceptedApiRequest, type PagedData } from '@/shared/api';

export const getClients = (params: ClientListParams): Promise<PagedData<Client>> => {
  const config: AxiosRequestConfig = {
    method: 'GET',
    url: '/user/list',
    params,
  };

  return interceptedApiRequest<PagedData<Client>>(config);
};

export const updateClient = (id: number, data: ClientChanges): Promise<Client> => {
  const config: AxiosRequestConfig = {
    method: 'PUT',
    url: `/user/update/${id}`,
    data,
  };

  return interceptedApiRequest<Client>(config);
};
