import { login } from '@/entities/auth/api/auth-api';
import { ForbiddenRoleError, logIn } from '@/entities/auth/model/log-in';
import { getAccessToken, getRefreshToken, removeTokens } from '@/shared/api';

vi.mock('@/entities/auth/api/auth-api', () => ({ login: vi.fn() }));

const values = { email: 'admin@hotbox.test', password: 'secret-password' };

const createToken = (role: string): string =>
  `header.${btoa(JSON.stringify({ role, email: '>>>???' }))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '')}.sign`;

const mockLogin = (role: string): void => {
  vi.mocked(login).mockResolvedValue({
    access: { token: createToken(role), expiresIn: 3600 },
    refresh: { token: 'header.refresh.sign', expiresIn: 3600 },
  });
};

afterEach(() => {
  removeTokens();
});

test('saves the tokens of an admin', async () => {
  mockLogin('ADMIN');

  await logIn(values);

  expect(getAccessToken()).toBe(createToken('ADMIN'));
  expect(getRefreshToken()).toBe('header.refresh.sign');
});

test('refuses a client and saves nothing', async () => {
  mockLogin('CLIENT');

  await expect(logIn(values)).rejects.toBeInstanceOf(ForbiddenRoleError);

  expect(getAccessToken()).toBeUndefined();
  expect(getRefreshToken()).toBeUndefined();
});
