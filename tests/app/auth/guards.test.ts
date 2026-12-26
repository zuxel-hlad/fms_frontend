import { signIn, tokens } from '@tests/session';
import { AxiosError, type AxiosResponse } from 'axios';

import { redirectAuthorized, requireAdmin } from '@/app/auth/guards';
import { queryClient } from '@/app/query-client';
import { Role } from '@/entities/auth';
import { getAuthUser } from '@/entities/auth/api/auth-api';
import { getRefreshToken, removeTokens } from '@/shared/api';

vi.mock('@/entities/auth/api/auth-api', () => ({ getAuthUser: vi.fn(), login: vi.fn() }));

const mockAccount = (role: Role): void => {
  vi.mocked(getAuthUser).mockResolvedValue({ id: 1, email: 'admin@hotbox.test', role });
};

const failWith = (status?: number): void => {
  const response = status ? ({ status } as AxiosResponse) : undefined;

  vi.mocked(getAuthUser).mockRejectedValue(new AxiosError('failed', undefined, undefined, undefined, response));
};

const expectRedirect = async (path: string, guard: () => unknown): Promise<void> => {
  const response = (await Promise.resolve()
    .then(guard)
    .catch((error: unknown) => error)) as Response;

  expect(response.headers.get('Location')).toBe(path);
};

afterEach(() => {
  removeTokens();
  queryClient.clear();
  vi.mocked(getAuthUser).mockReset();
});

test('lets an admin in', async () => {
  signIn();
  mockAccount(Role.ADMIN);

  await expect(requireAdmin()).resolves.toBeUndefined();
});

test('asks the server about the account only once', async () => {
  signIn();
  mockAccount(Role.ADMIN);

  await requireAdmin();
  await requireAdmin();

  expect(getAuthUser).toHaveBeenCalledOnce();
});

test('redirects without tokens and asks the server nothing', async () => {
  await expectRedirect('/login', requireAdmin);

  expect(getAuthUser).not.toHaveBeenCalled();
});

test('answers a client with 403 and keeps the session', async () => {
  signIn();
  mockAccount(Role.CLIENT);

  await expect(requireAdmin()).rejects.toMatchObject({ init: { status: 403 } });
  expect(getRefreshToken()).toBe(tokens.refresh.token);
});

test('says that the session has ended when the request ended it', async () => {
  signIn();
  vi.mocked(getAuthUser).mockImplementation(() => {
    removeTokens();

    return Promise.reject(new AxiosError('rejected'));
  });

  await expectRedirect('/session-expired', requireAdmin);
});

test.each([undefined, 400, 404, 500])('keeps the session and passes the error on for %s', async (status) => {
  signIn();
  failWith(status);

  await expect(requireAdmin()).rejects.toThrow('failed');
  expect(getRefreshToken()).toBe(tokens.refresh.token);
});

test('lets a signed out visitor stay on a guest page', () => {
  expect(redirectAuthorized).not.toThrow();
});

test('sends a signed in user from a guest page to the home page', async () => {
  signIn();

  await expectRedirect('/', redirectAuthorized);
});
