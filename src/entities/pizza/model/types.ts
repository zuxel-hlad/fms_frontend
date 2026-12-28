import type { z } from 'zod';

import type { pizzaSchema } from '@/entities/pizza/model/schema';

export type PizzaValues = z.infer<typeof pizzaSchema>;

export type PizzaIngredient = PizzaValues['ingredients'][number];

export interface Pizza extends PizzaValues {
  id: number;
  favoritesCount: number;
}

export interface PizzaIngredientRow {
  key: string;
  nameUaError?: string;
  nameEnError?: string;
}

export type PizzaErrorKey = 'pizza.imgUrlInvalid' | 'pizza.duplicate';

export enum PizzaSort {
  NEWEST = '',
  PRICE_ASC = 'price-asc',
  PRICE_DESC = 'price-desc',
  CALORIES_ASC = 'calories-asc',
  CALORIES_DESC = 'calories-desc',
  LIKES_DESC = 'likes-desc',
  LIKES_ASC = 'likes-asc',
}

export enum SortDirection {
  ASC = 'ASC',
  DESC = 'DESC',
}

export interface PizzaFilters {
  search: string;
  priceMin: string;
  priceMax: string;
  sort: PizzaSort;
}

export interface PizzaSortParams {
  price?: SortDirection;
  calories?: SortDirection;
  favoritesCount?: SortDirection;
}

export interface PizzaFilterParams extends PizzaSortParams {
  searchQuery?: string;
  priceMin?: string;
  priceMax?: string;
}

export interface PizzaListParams extends PizzaFilterParams {
  page: number;
  pageSize: number;
}
