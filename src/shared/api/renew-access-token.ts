import { isAxiosError } from 'axios';

import { publicInstance } from './public-instance';
import { ACCESS_TOKEN, getRefreshToken, removeTokens, saveToken } from './tokens';
import type { Token } from './types';

const REJECTED_TOKEN_STATUSES = [400, 401];

let pendingRenewal: Promise<string> | null = null;

async function requestAccessToken(refreshToken: string): Promise<string> {
  try {
    const { data } = await publicInstance.post<Token>('/token/renew', { token: refreshToken });

    if (getRefreshToken() === refreshToken) {
      saveToken(ACCESS_TOKEN, data);
    }

    return data.token;
  } catch (error) {
    const isRejected = isAxiosError(error) && REJECTED_TOKEN_STATUSES.includes(error.response?.status ?? 0);

    if (isRejected && getRefreshToken() === refreshToken) {
      removeTokens();
    }

    throw error;
  }
}

export function renewAccessToken(refreshToken: string): Promise<string> {
  pendingRenewal ??= requestAccessToken(refreshToken).finally(() => {
    pendingRenewal = null;
  });

  return pendingRenewal;
}
