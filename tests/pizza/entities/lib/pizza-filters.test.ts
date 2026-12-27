import { getPizzaFilterParams, getPizzaFilters } from '@/entities/pizza/lib/pizza-filters';

const getParams = (search: string): unknown =>
  JSON.parse(JSON.stringify(getPizzaFilterParams(getPizzaFilters(new URLSearchParams(search)))));

test.each([
  ['', {}],
  ['search=%20%20&priceMin=&priceMax=&sort=', {}],
  ['search=%20Діабло%20', { searchQuery: 'Діабло' }],
  ['priceMin=100&priceMax=300', { priceMin: '100', priceMax: '300' }],
  ['priceMin=100', { priceMin: '100' }],
  ['priceMax=300', { priceMax: '300' }],
  ['priceMin=0&priceMax=1.5&sort=name-asc', {}],
  ['sort=price-asc', { price: 'ASC' }],
  ['sort=price-desc', { price: 'DESC' }],
  ['sort=calories-asc', { calories: 'ASC' }],
  ['sort=calories-desc', { calories: 'DESC' }],
  ['sort=likes-asc', { favoritesCount: 'ASC' }],
  ['sort=likes-desc', { favoritesCount: 'DESC' }],
])('turns "%s" into request parameters', (search, expected) => {
  expect(getParams(search)).toEqual(expected);
});
