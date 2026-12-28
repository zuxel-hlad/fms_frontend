import type { AdminFilterParams, AdminFilters } from '@/entities/admin/model/types';
import { getIdParam } from '@/shared/lib/id-param';
import { normalizeSearch } from '@/shared/lib/normalize-search';

export const getAdminFilters = (searchParams: URLSearchParams): AdminFilters => ({
  search: searchParams.get('search') ?? '',
  orderId: getIdParam(searchParams, 'orderId'),
  userId: getIdParam(searchParams, 'userId'),
});

export const getAdminFilterParams = ({ search, orderId, userId }: AdminFilters): AdminFilterParams => ({
  search: normalizeSearch(search) || undefined,
  orderId: orderId || undefined,
  userId: userId || undefined,
});
