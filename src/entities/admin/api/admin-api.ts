import type { AxiosRequestConfig } from 'axios';

import type { Admin, AdminListParams } from '@/entities/admin/model/types';
import { interceptedApiRequest, type PagedData } from '@/shared/api';

export const getAdmins = (params: AdminListParams): Promise<PagedData<Admin>> => {
  const config: AxiosRequestConfig = {
    method: 'GET',
    url: '/admin/list',
    params,
  };

  return interceptedApiRequest<PagedData<Admin>>(config);
};

export const deleteAdmin = (id: number): Promise<void> => {
  const config: AxiosRequestConfig = {
    method: 'DELETE',
    url: `/admin/delete/${id}`,
  };

  return interceptedApiRequest<void>(config);
};
