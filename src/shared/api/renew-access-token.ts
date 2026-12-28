import type { AxiosRequestConfig } from 'axios';

import { apiRequest } from './api-request';
import type { Token } from './types';

export const renewAccessToken = (token: string): Promise<Token> => {
  const config: AxiosRequestConfig = {
    method: 'POST',
    url: '/token/renew',
    data: { token },
  };

  return apiRequest<Token>(config);
};
