import axios, { type AxiosRequestConfig } from 'axios';

import { API_CONFIG } from '@/shared/config';

export const publicInstance = axios.create(API_CONFIG);

export const apiRequest = async <T>(config: AxiosRequestConfig): Promise<T> => {
  const response = await publicInstance<T>(config);
  return response.data;
};
