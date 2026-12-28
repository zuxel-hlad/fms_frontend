import { createClient, getClients, updateClient } from '@/entities/client/api/client-api';
import { interceptedApiRequest } from '@/shared/api';

vi.mock('@/shared/api', () => ({ interceptedApiRequest: vi.fn() }));

test('loads, creates and updates with a token', async () => {
  const params = { page: 2, pageSize: 8, search: 'олена' };
  await getClients(params);
  expect(interceptedApiRequest).toHaveBeenLastCalledWith({ method: 'GET', url: '/user/list', params });

  const newClient = { username: 'Олена', email: 'olena@hotbox.test', phone: '', password: 'secret-password' };
  await createClient(newClient);
  expect(interceptedApiRequest).toHaveBeenLastCalledWith({ method: 'POST', url: '/user/create', data: newClient });

  await updateClient(5, { bonuses: 0 });
  expect(interceptedApiRequest).toHaveBeenLastCalledWith({
    method: 'PUT',
    url: '/user/update/5',
    data: { bonuses: 0 },
  });
});
