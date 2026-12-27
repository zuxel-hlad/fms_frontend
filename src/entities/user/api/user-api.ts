import type { AxiosRequestConfig } from 'axios';

import type { AuthUser, PersonalDataValues } from '@/entities/user/model/types';
import { interceptedApiRequest } from '@/shared/api';

export const getAuthUser = async (): Promise<AuthUser> => {
  const config: AxiosRequestConfig = {
    method: 'GET',
    url: '/user/me',
  };

  const { user } = await interceptedApiRequest<{ user: AuthUser }>(config);

  return user;
};

export const updatePersonalData = (id: number, data: PersonalDataValues): Promise<AuthUser> => {
  const config: AxiosRequestConfig = {
    method: 'PUT',
    url: `/admin/update/${id}`,
    data,
  };

  return interceptedApiRequest<AuthUser>(config);
};
