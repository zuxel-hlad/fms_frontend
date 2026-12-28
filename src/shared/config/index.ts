import type { CreateAxiosDefaults } from 'axios';

export const DEFAULT_LOCALE = 'uk-UA';
export const ACCESS_TOKEN = 'HotboxAccessToken';
export const REFRESH_TOKEN = 'HotboxRefreshToken';
export const TOKEN_EXPIRY_MARGIN_SECONDS = 10;
export const PAGE_SIZE = 8;
export const PHONE_SEPARATORS = /[\s()-]/g;

export const API_CONFIG: CreateAxiosDefaults = {
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 15_000,
};
