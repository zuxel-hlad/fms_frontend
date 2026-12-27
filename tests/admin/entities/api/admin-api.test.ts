import { deleteAdmin, getAdmins } from '@/entities/admin/api/admin-api';
import { interceptedApiRequest } from '@/shared/api';

vi.mock('@/shared/api', () => ({ interceptedApiRequest: vi.fn() }));

test('loads a page of the list with a token', async () => {
  await getAdmins({ page: 2, pageSize: 8 });

  expect(interceptedApiRequest).toHaveBeenCalledWith({
    method: 'GET',
    url: '/admin/list',
    params: { page: 2, pageSize: 8 },
  });
});

test('deletes with a token', async () => {
  await deleteAdmin(7);

  expect(interceptedApiRequest).toHaveBeenLastCalledWith({ method: 'DELETE', url: '/admin/delete/7' });
});
