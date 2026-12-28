import { olena } from '@tests/client/fixtures';

import { getClientChanges } from '@/entities/client/lib/get-client-changes';

test('keeps only the changed fields, even emptied ones', () => {
  expect(getClientChanges(olena, { ...olena, phone: '' }, { phone: true, email: false })).toEqual({ phone: '' });
});

test('sends the bonuses the admin saw together with the new ones', () => {
  expect(getClientChanges(olena, { ...olena, bonuses: 0 }, { bonuses: true })).toEqual({
    bonuses: 0,
    expectedBonuses: olena.bonuses,
  });
});
