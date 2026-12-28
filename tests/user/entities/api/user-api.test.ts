import { admin } from '@tests/session';

import { getAuthUser, updatePersonalData } from '@/entities/user/api/user-api';
import { interceptedApiRequest } from '@/shared/api';

vi.mock('@/shared/api', () => ({ interceptedApiRequest: vi.fn() }));

test('loads the logged in account with a token', async () => {
  vi.mocked(interceptedApiRequest).mockResolvedValue({ user: admin });

  await expect(getAuthUser()).resolves.toEqual(admin);
  expect(interceptedApiRequest).toHaveBeenCalledWith({ method: 'GET', url: '/user/me' });
});

test('updates the account by its id with the values as they are', async () => {
  const values = { email: 'new@hotbox.test', firstName: 'Олена', lastName: 'Савчук', phone: '+380503216587' };
  const saved = { ...admin, ...values };
  vi.mocked(interceptedApiRequest).mockResolvedValue(saved);

  await expect(updatePersonalData(admin.id, values)).resolves.toEqual(saved);
  expect(interceptedApiRequest).toHaveBeenLastCalledWith({ method: 'PUT', url: '/admin/update/1', data: values });
});
