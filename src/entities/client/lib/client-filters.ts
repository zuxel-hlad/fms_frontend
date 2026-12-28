import type { ClientFilterParams, ClientFilters } from '@/entities/client/model/types';
import { normalizeSearch } from '@/shared/lib/normalize-search';

export const getClientFilters = (searchParams: URLSearchParams): ClientFilters => ({
  search: searchParams.get('search') ?? '',
});

export const getClientFilterParams = ({ search }: ClientFilters): ClientFilterParams => ({
  search: normalizeSearch(search) || undefined,
});
