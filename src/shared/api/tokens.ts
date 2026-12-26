import Cookies, { type CookieChangeOptions } from 'universal-cookie';

import type { Token } from './types';

export const ACCESS_TOKEN = 'HotboxAccessToken';
export const REFRESH_TOKEN = 'HotboxRefreshToken';

const EXPIRY_MARGIN_SECONDS = 10;

const cookies = new Cookies();

export function getAccessToken(): string | undefined {
  return cookies.get<string | undefined>(ACCESS_TOKEN);
}

export function getRefreshToken(): string | undefined {
  return cookies.get<string | undefined>(REFRESH_TOKEN);
}

export function saveToken(name: typeof ACCESS_TOKEN | typeof REFRESH_TOKEN, { token, expiresIn }: Token): void {
  const expires = new Date(Date.now() + (expiresIn - EXPIRY_MARGIN_SECONDS) * 1000);

  cookies.set(name, token, { expires, path: '/' });
}

export function removeAccessToken(): void {
  cookies.remove(ACCESS_TOKEN, { path: '/' });
}

export function removeTokens(): void {
  removeAccessToken();
  cookies.remove(REFRESH_TOKEN, { path: '/' });
}

export function onTokenChange(listener: (change: CookieChangeOptions) => void): () => void {
  cookies.addChangeListener(listener);

  return () => cookies.removeChangeListener(listener);
}
