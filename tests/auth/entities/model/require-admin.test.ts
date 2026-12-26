import { QueryClient } from '@tanstack/react-query';

import { getAuthUser } from '@/entities/auth/api/auth-api';
import { requireAdmin } from '@/entities/auth/model/require-admin';
import { ACCESS_TOKEN, getAccessToken, removeTokens, saveToken } from '@/shared/api';

vi.mock('@/entities/auth/api/auth-api', () => ({ getAuthUser: vi.fn() }));

const guard = (): Promise<null> => requireAdmin(new QueryClient())();

const signIn = (): void => saveToken(ACCESS_TOKEN, { token: 'header.access.sign', expiresIn: 3600 });

const expectRedirectToLogin = async (): Promise<void> => {
  const response = (await guard().catch((error: unknown) => error)) as Response;

  expect(response.headers.get('Location')).toBe('/login');
  expect(getAccessToken()).toBeUndefined();
};

beforeEach(() => {
  vi.mocked(getAuthUser).mockReset();
});

afterEach(() => {
  removeTokens();
});

test('lets an admin in', async () => {
  signIn();
  vi.mocked(getAuthUser).mockResolvedValue({ id: 1, email: 'admin@hotbox.test', role: 'ADMIN' });

  await expect(guard()).resolves.toBeNull();
});

test('redirects without tokens and asks the server nothing', async () => {
  await expectRedirectToLogin();
  expect(getAuthUser).not.toHaveBeenCalled();
});

test('redirects a client', async () => {
  signIn();
  vi.mocked(getAuthUser).mockResolvedValue({ id: 2, email: 'john@hotbox.test', role: 'CLIENT' });

  await expectRedirectToLogin();
});

test('redirects when the account cannot be loaded', async () => {
  signIn();
  vi.mocked(getAuthUser).mockRejectedValue(new Error('Not authorized.'));

  await expectRedirectToLogin();
});
