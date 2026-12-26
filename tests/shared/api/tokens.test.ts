import {
  ACCESS_TOKEN,
  getAccessToken,
  getRefreshToken,
  onTokenChange,
  REFRESH_TOKEN,
  removeTokens,
  saveToken,
} from '@/shared/api';

afterEach(() => {
  removeTokens();
  vi.useRealTimers();
});

test('saves and removes both tokens', () => {
  saveToken(ACCESS_TOKEN, { token: 'header.access.sign', expiresIn: 3600 });
  saveToken(REFRESH_TOKEN, { token: 'header.refresh.sign', expiresIn: 3600 });

  expect(getAccessToken()).toBe('header.access.sign');
  expect(getRefreshToken()).toBe('header.refresh.sign');

  removeTokens();

  expect(getAccessToken()).toBeUndefined();
  expect(getRefreshToken()).toBeUndefined();
});

test('drops a token ten seconds before the server would', () => {
  vi.useFakeTimers();
  saveToken(ACCESS_TOKEN, { token: 'header.access.sign', expiresIn: 60 });

  vi.advanceTimersByTime(49_000);
  expect(getAccessToken()).toBe('header.access.sign');

  vi.advanceTimersByTime(2_000);
  expect(getAccessToken()).toBeUndefined();
});

test('tells a listener about token changes until it unsubscribes', () => {
  const listener = vi.fn();
  const unsubscribe = onTokenChange(listener);

  saveToken(ACCESS_TOKEN, { token: 'header.access.sign', expiresIn: 3600 });
  unsubscribe();
  removeTokens();

  expect(listener).toHaveBeenCalledTimes(1);
  expect(listener).toHaveBeenCalledWith(expect.objectContaining({ name: ACCESS_TOKEN, value: 'header.access.sign' }));
});
