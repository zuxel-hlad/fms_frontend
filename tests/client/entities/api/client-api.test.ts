import { getClients, updateClient } from '@/entities/client/api/client-api';
import { interceptedApiRequest } from '@/shared/api';

vi.mock('@/shared/api', () => ({ interceptedApiRequest: vi.fn() }));

test('loads and updates with a token', async () => {
  const params = { page: 2, pageSize: 8, search: 'олена' };
  await getClients(params);
  expect(interceptedApiRequest).toHaveBeenLastCalledWith({ method: 'GET', url: '/user/list', params });

  await updateClient(5, { bonuses: 0 });
  expect(interceptedApiRequest).toHaveBeenLastCalledWith({
    method: 'PUT',
    url: '/user/update/5',
    data: { bonuses: 0 },
  });
});
