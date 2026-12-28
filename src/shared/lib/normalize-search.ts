import { PHONE_SEPARATORS } from '@/shared/config';

const PHONE_PART = /^[+\d\s()-]*\d[+\d\s()-]*$/;

export const normalizeSearch = (search: string): string =>
  PHONE_PART.test(search) ? search.replace(PHONE_SEPARATORS, '') : search.trim();
