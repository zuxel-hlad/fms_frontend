import {
  type PizzaFilterParams,
  type PizzaFilters,
  PizzaSort,
  type PizzaSortParams,
  SortDirection,
} from '@/entities/pizza/model/types';

const PRICE = /^[1-9]\d{0,8}$/;

const SORT_PARAMS: Record<PizzaSort, PizzaSortParams> = {
  [PizzaSort.NEWEST]: {},
  [PizzaSort.PRICE_ASC]: { price: SortDirection.ASC },
  [PizzaSort.PRICE_DESC]: { price: SortDirection.DESC },
  [PizzaSort.CALORIES_ASC]: { calories: SortDirection.ASC },
  [PizzaSort.CALORIES_DESC]: { calories: SortDirection.DESC },
  [PizzaSort.LIKES_ASC]: { favoritesCount: SortDirection.ASC },
  [PizzaSort.LIKES_DESC]: { favoritesCount: SortDirection.DESC },
};

const getPrice = (searchParams: URLSearchParams, name: 'priceMin' | 'priceMax'): string => {
  const price = searchParams.get(name) ?? '';

  return PRICE.test(price) ? price : '';
};

const getSort = (searchParams: URLSearchParams): PizzaSort =>
  Object.values(PizzaSort).find((sort) => sort === searchParams.get('sort')) ?? PizzaSort.NEWEST;

export const getPizzaFilters = (searchParams: URLSearchParams): PizzaFilters => ({
  search: searchParams.get('search') ?? '',
  priceMin: getPrice(searchParams, 'priceMin'),
  priceMax: getPrice(searchParams, 'priceMax'),
  sort: getSort(searchParams),
});

export const getPizzaFilterParams = (filters: PizzaFilters): PizzaFilterParams => ({
  searchQuery: filters.search.trim() || undefined,
  priceMin: filters.priceMin || undefined,
  priceMax: filters.priceMax || undefined,
  ...SORT_PARAMS[filters.sort],
});
