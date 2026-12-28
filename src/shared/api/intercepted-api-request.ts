import axios, { type AxiosError, type AxiosRequestConfig, type InternalAxiosRequestConfig, isAxiosError } from 'axios';

import { ACCESS_TOKEN, API_CONFIG } from '@/shared/config';

import { renewAccessToken } from './renew-access-token';
import { getAccessToken, getRefreshToken, removeAccessToken, removeTokens, saveToken } from './tokens';
import type { Token } from './types';

export const interceptedInstance = axios.create(API_CONFIG);

let pendingRenewal: Promise<string> | undefined;

const isRenewalRejected = (error: unknown): boolean =>
  isAxiosError(error) && [400, 401].includes(error.response?.status ?? 0);

const isUnauthorized = (error: unknown): error is AxiosError => isAxiosError(error) && error.response?.status === 401;

const isAccessTokenRejected = (error: unknown): boolean =>
  isUnauthorized(error) && error.config?.headers.Authorization === `Token ${getAccessToken()}`;

const isSessionKept = (refreshToken: string | undefined): boolean =>
  refreshToken !== undefined && getRefreshToken() === refreshToken;

const saveRenewedToken = (refreshToken: string, access: Token): void => {
  if (getRefreshToken() === refreshToken) {
    saveToken(ACCESS_TOKEN, access);
  }
};

const removeRejectedTokens = (refreshToken: string, error: unknown): void => {
  if (getRefreshToken() === refreshToken && isRenewalRejected(error)) {
    removeTokens();
  }
};

const renewStoredToken = async (refreshToken: string): Promise<string> => {
  const access = await renewAccessToken(refreshToken);
  saveRenewedToken(refreshToken, access);

  return access.token;
};

const renewSession = async (refreshToken: string): Promise<string> => {
  try {
    return await renewStoredToken(refreshToken);
  } catch (error) {
    removeRejectedTokens(refreshToken, error);
    throw error;
  }
};

const shareRenewal = (refreshToken: string): Promise<string> => {
  pendingRenewal ??= renewSession(refreshToken).finally(() => {
    pendingRenewal = undefined;
  });

  return pendingRenewal;
};

const findAccessToken = async (): Promise<string | undefined> => {
  const accessToken = getAccessToken();
  const refreshToken = getRefreshToken();

  if (accessToken || !refreshToken) return accessToken;

  return shareRenewal(refreshToken);
};

interceptedInstance.interceptors.request.use(async (config): Promise<InternalAxiosRequestConfig> => {
  const accessToken = await findAccessToken();

  if (accessToken) {
    config.headers.Authorization = `Token ${accessToken}`;
  }

  return config;
});

const dropRejectedToken = (): void => (getRefreshToken() ? removeAccessToken() : removeTokens());

const sendRequest = async <T>(config: AxiosRequestConfig): Promise<T> => {
  const response = await interceptedInstance<T>(config);
  return response.data;
};

const retryRequest = async <T>(config: AxiosRequestConfig): Promise<T> => {
  try {
    return await sendRequest<T>(config);
  } catch (error) {
    if (isAccessTokenRejected(error)) {
      removeTokens();
    }

    throw error;
  }
};

export const interceptedApiRequest = async <T>(config: AxiosRequestConfig): Promise<T> => {
  const refreshToken = getRefreshToken();

  try {
    return await sendRequest<T>(config);
  } catch (error) {
    if (isAccessTokenRejected(error)) {
      dropRejectedToken();
    }

    if (isUnauthorized(error) && isSessionKept(refreshToken)) return retryRequest<T>(config);

    throw error;
  }
};
