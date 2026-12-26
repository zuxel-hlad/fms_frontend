import axios, { type InternalAxiosRequestConfig } from 'axios';

import { renewAccessToken } from './renew-access-token';
import { getAccessToken, getRefreshToken } from './tokens';

export const interceptedInstance = axios.create({ baseURL: import.meta.env.VITE_API_URL });

async function findAccessToken(): Promise<string | undefined> {
  const accessToken = getAccessToken();
  const refreshToken = getRefreshToken();

  if (accessToken || !refreshToken) {
    return accessToken;
  }

  return renewAccessToken(refreshToken);
}

interceptedInstance.interceptors.request.use(async (config): Promise<InternalAxiosRequestConfig> => {
  const accessToken = await findAccessToken();

  if (accessToken) {
    config.headers.Authorization = `Token ${accessToken}`;
  }

  return config;
});
