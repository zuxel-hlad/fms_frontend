import { tokens } from '@tests/session';

import { getRefreshToken, onTokenChange, removeTokens, saveToken } from '@/shared/api';
import { getAccessToken } from '@/shared/api/tokens';
import { ACCESS_TOKEN, REFRESH_TOKEN } from '@/shared/config';

afterEach(() => {
  removeTokens();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

test('saves and removes both tokens', () => {
  saveToken(ACCESS_TOKEN, tokens.access);
  saveToken(REFRESH_TOKEN, tokens.refresh);

  expect(getAccessToken()).toBe(tokens.access.token);
  expect(getRefreshToken()).toBe(tokens.refresh.token);

  removeTokens();

  expect(getAccessToken()).toBeUndefined();
  expect(getRefreshToken()).toBeUndefined();
});

test('drops a token ten seconds before the server would', () => {
  vi.useFakeTimers();
  saveToken(ACCESS_TOKEN, { ...tokens.access, expiresIn: 60 });

  vi.advanceTimersByTime(49_000);
  expect(getAccessToken()).toBe(tokens.access.token);

  vi.advanceTimersByTime(2_000);
  expect(getAccessToken()).toBeUndefined();
});

test('tells a listener about token changes until it unsubscribes', () => {
  const listener = vi.fn();
  const unsubscribe = onTokenChange(listener);

  saveToken(ACCESS_TOKEN, tokens.access);
  unsubscribe();
  removeTokens();

  expect(listener).toHaveBeenCalledTimes(1);
  expect(listener).toHaveBeenCalledWith(expect.objectContaining({ name: ACCESS_TOKEN, value: tokens.access.token }));
});

test('marks the cookies as secure on https only', () => {
  const write = vi.spyOn(document, 'cookie', 'set');

  saveToken(ACCESS_TOKEN, tokens.access);
  expect(write.mock.lastCall?.[0]).not.toContain('Secure');

  vi.stubGlobal('location', { protocol: 'https:' });
  saveToken(ACCESS_TOKEN, tokens.access);
  expect(write.mock.lastCall?.[0]).toContain('Secure');
});
