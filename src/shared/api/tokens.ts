import Cookies, { type CookieChangeOptions } from 'universal-cookie';

import { ACCESS_TOKEN, REFRESH_TOKEN, TOKEN_EXPIRY_MARGIN_SECONDS } from '@/shared/config';

import type { Token } from './types';

const cookies = new Cookies();

export const getAccessToken = (): string | undefined => cookies.get<string | undefined>(ACCESS_TOKEN);

export const getRefreshToken = (): string | undefined => cookies.get<string | undefined>(REFRESH_TOKEN);

export const saveToken = (name: typeof ACCESS_TOKEN | typeof REFRESH_TOKEN, { token, expiresIn }: Token): void =>
  cookies.set(name, token, {
    expires: new Date(Date.now() + (expiresIn - TOKEN_EXPIRY_MARGIN_SECONDS) * 1000),
    path: '/',
    secure: window.location.protocol === 'https:',
  });

export const removeAccessToken = (): void => cookies.remove(ACCESS_TOKEN, { path: '/' });

export const removeTokens = (): void => {
  removeAccessToken();
  cookies.remove(REFRESH_TOKEN, { path: '/' });
};

export const onTokenChange = (listener: (change: CookieChangeOptions) => void): (() => void) => {
  cookies.addChangeListener(listener);

  return () => cookies.removeChangeListener(listener);
};
