import { getAuthUser, login } from '@/entities/auth/api/auth-api';
import { Role } from '@/entities/auth/model/types';
import { apiRequest, interceptedApiRequest } from '@/shared/api';

vi.mock('@/shared/api', () => ({ apiRequest: vi.fn(), interceptedApiRequest: vi.fn() }));

test('logs in without a token, wrapping the values in user', async () => {
  const values = { email: 'admin@hotbox.test', password: 'secret-password' };

  await login(values);

  expect(apiRequest).toHaveBeenCalledWith({ method: 'POST', url: '/auth/login', data: { user: values } });
});

test('loads the logged in account with a token', async () => {
  const user = { id: 1, email: 'admin@hotbox.test', role: Role.ADMIN };
  vi.mocked(interceptedApiRequest).mockResolvedValue({ user });

  await expect(getAuthUser()).resolves.toEqual(user);
  expect(interceptedApiRequest).toHaveBeenCalledWith({ method: 'GET', url: '/user/me' });
});
