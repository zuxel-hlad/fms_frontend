import type { AxiosRequestConfig } from 'axios';

import { interceptedInstance } from './intercepted-instance';
import { publicInstance } from './public-instance';

export async function apiRequest<T>(config: AxiosRequestConfig): Promise<T> {
  const { data } = await publicInstance.request<T>(config);

  return data;
}

export async function interceptedApiRequest<T>(config: AxiosRequestConfig): Promise<T> {
  const { data } = await interceptedInstance.request<T>(config);

  return data;
}
