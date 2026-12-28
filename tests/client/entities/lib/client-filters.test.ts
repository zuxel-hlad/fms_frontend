import { getClientFilterParams, getClientFilters } from '@/entities/client/lib/client-filters';

test.each([
  ['', undefined],
  ['search=%20%20', undefined],
  ['search=%20Олена%20', 'Олена'],
  ['search=(067)%20123', '067123'],
])('turns "%s" into the search "%s"', (address, search) => {
  expect(getClientFilterParams(getClientFilters(new URLSearchParams(address))).search).toBe(search);
});
