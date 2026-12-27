import type { AdminFilterParams, AdminFilters } from '@/entities/admin/model/types';
import { PHONE_SEPARATORS } from '@/entities/user/@x/admin';

const RECORD_ID = /^[1-9]\d{0,8}$/;

const PHONE_PART = /^[+\d\s()-]*\d[+\d\s()-]*$/;

const getId = (searchParams: URLSearchParams, name: keyof AdminFilters): string => {
  const id = searchParams.get(name) ?? '';

  return RECORD_ID.test(id) ? id : '';
};

const normalizeSearch = (search: string): string =>
  PHONE_PART.test(search) ? search.replace(PHONE_SEPARATORS, '') : search.trim();

export const getAdminFilters = (searchParams: URLSearchParams): AdminFilters => ({
  search: searchParams.get('search') ?? '',
  orderId: getId(searchParams, 'orderId'),
  userId: getId(searchParams, 'userId'),
});

export const getAdminFilterParams = ({ search, orderId, userId }: AdminFilters): AdminFilterParams => ({
  search: normalizeSearch(search) || undefined,
  orderId: orderId || undefined,
  userId: userId || undefined,
});
