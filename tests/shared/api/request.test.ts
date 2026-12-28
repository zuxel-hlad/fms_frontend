import { createToken, signIn, tokens } from '@tests/session';
import { AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';

import {
  apiRequest,
  getRefreshToken,
  interceptedApiRequest,
  onTokenChange,
  removeTokens,
  saveToken,
} from '@/shared/api';
import { publicInstance } from '@/shared/api/api-request';
import { interceptedInstance } from '@/shared/api/intercepted-api-request';
import { getAccessToken } from '@/shared/api/tokens';
import { ACCESS_TOKEN, REFRESH_TOKEN } from '@/shared/config';

const respond = (config: InternalAxiosRequestConfig, data: unknown): AxiosResponse => ({
  data,
  status: 200,
  statusText: 'OK',
  headers: {},
  config,
});

const reject = (config: InternalAxiosRequestConfig, status: number): Promise<never> =>
  Promise.reject(
    new AxiosError('rejected', undefined, config, undefined, { ...respond(config, {}), status } as AxiosResponse),
  );

const publicAdapter = vi.fn<(config: InternalAxiosRequestConfig) => Promise<AxiosResponse>>();
const protectedAdapter = vi.fn<(config: InternalAxiosRequestConfig) => Promise<AxiosResponse>>();

const getSentHeader = (): unknown => protectedAdapter.mock.lastCall?.[0].headers.Authorization;

const getData = (): Promise<string> => interceptedApiRequest<string>({ url: '/data' });

const renewedToken = createToken('renewed');
const newRefreshToken = createToken('new-refresh');

const signInAgain = (): void => {
  removeTokens();
  saveToken(ACCESS_TOKEN, createToken('new-access'));
  saveToken(REFRESH_TOKEN, newRefreshToken);
};

beforeEach(() => {
  publicInstance.defaults.adapter = publicAdapter;
  interceptedInstance.defaults.adapter = protectedAdapter;
  publicAdapter.mockReset().mockImplementation((config) => Promise.resolve(respond(config, renewedToken)));
  protectedAdapter.mockReset().mockImplementation((config) => Promise.resolve(respond(config, 'data')));
});

afterEach(() => {
  removeTokens();
});

test('sends no token with a plain request', async () => {
  saveToken(ACCESS_TOKEN, tokens.access);

  await apiRequest({ url: '/auth/login' });

  expect(publicAdapter.mock.lastCall?.[0].headers.Authorization).toBeUndefined();
});

test('sends the access token in the Token scheme', async () => {
  saveToken(ACCESS_TOKEN, tokens.access);

  await expect(getData()).resolves.toBe('data');

  expect(getSentHeader()).toBe(`Token ${tokens.access.token}`);
  expect(publicAdapter).not.toHaveBeenCalled();
});

test('sends no header without tokens', async () => {
  await getData();

  expect(getSentHeader()).toBeUndefined();
  expect(publicAdapter).not.toHaveBeenCalled();
});

test('renews the access token before a request', async () => {
  saveToken(REFRESH_TOKEN, tokens.refresh);

  await getData();

  expect(publicAdapter).toHaveBeenCalledTimes(1);
  expect(publicAdapter.mock.lastCall?.[0].url).toBe('/token/renew');
  expect(publicAdapter.mock.lastCall?.[0].data).toBe(JSON.stringify({ token: tokens.refresh.token }));
  expect(getSentHeader()).toBe(`Token ${renewedToken.token}`);
  expect(getAccessToken()).toBe(renewedToken.token);
});

test('renews the access token once for parallel requests', async () => {
  saveToken(REFRESH_TOKEN, tokens.refresh);

  await Promise.all([getData(), getData(), getData()]);

  expect(publicAdapter).toHaveBeenCalledTimes(1);
  expect(protectedAdapter).toHaveBeenCalledTimes(3);
  expect(getSentHeader()).toBe(`Token ${renewedToken.token}`);
});

test('sends a form with a file as a form', async () => {
  const form = new FormData();
  form.append('image', new File(['pizza'], 'pizza.png'));

  await interceptedApiRequest({ method: 'POST', url: '/data', data: form });

  expect(protectedAdapter.mock.lastCall?.[0].data).toBe(form);
});

test.each([400, 401])('removes the tokens when the renewal is rejected with %i', async (status) => {
  saveToken(REFRESH_TOKEN, tokens.refresh);
  publicAdapter.mockImplementation((config) => reject(config, status));

  await expect(getData()).rejects.toThrow('rejected');

  expect(getRefreshToken()).toBeUndefined();
  expect(protectedAdapter).not.toHaveBeenCalled();
});

test('keeps the refresh token on a server error and renews again next time', async () => {
  saveToken(REFRESH_TOKEN, tokens.refresh);
  publicAdapter.mockImplementationOnce((config) => reject(config, 500));

  await expect(getData()).rejects.toThrow('rejected');
  expect(getRefreshToken()).toBe(tokens.refresh.token);

  await expect(getData()).resolves.toBe('data');
  expect(publicAdapter).toHaveBeenCalledTimes(2);
});

test('renews a rejected access token and repeats the request with the same body', async () => {
  signIn();
  protectedAdapter.mockImplementationOnce((config) => reject(config, 401));

  await expect(interceptedApiRequest({ method: 'POST', url: '/data', data: { id: 1 } })).resolves.toBe('data');

  const sentRequests = protectedAdapter.mock.calls.map(([{ method, data, headers }]) => [
    method,
    data,
    headers.Authorization,
  ]);
  expect(sentRequests).toEqual([
    ['post', '{"id":1}', `Token ${tokens.access.token}`],
    ['post', '{"id":1}', `Token ${renewedToken.token}`],
  ]);
  expect(getRefreshToken()).toBe(tokens.refresh.token);
});

test('renews the rejected access token once for parallel requests', async () => {
  signIn();
  protectedAdapter.mockImplementation((config) =>
    config.headers.Authorization === `Token ${renewedToken.token}`
      ? Promise.resolve(respond(config, 'data'))
      : reject(config, 401),
  );

  await expect(Promise.all([getData(), getData()])).resolves.toEqual(['data', 'data']);

  expect(publicAdapter).toHaveBeenCalledTimes(1);
  expect(protectedAdapter).toHaveBeenCalledTimes(4);
});

test('ends the session when the access token is rejected and there is nothing to renew it with', async () => {
  saveToken(ACCESS_TOKEN, tokens.access);
  protectedAdapter.mockImplementation((config) => reject(config, 401));
  const listener = vi.fn();
  const unsubscribe = onTokenChange(listener);

  await expect(getData()).rejects.toThrow('rejected');

  expect(protectedAdapter).toHaveBeenCalledOnce();
  expect(publicAdapter).not.toHaveBeenCalled();
  expect(listener).toHaveBeenCalledWith(expect.objectContaining({ name: REFRESH_TOKEN, value: undefined }));
  unsubscribe();
});

test('does not repeat a rejected request after a logout', async () => {
  signIn();
  protectedAdapter.mockImplementation((config) => {
    removeTokens();

    return reject(config, 401);
  });

  await expect(getData()).rejects.toThrow('rejected');

  expect(protectedAdapter).toHaveBeenCalledOnce();
  expect(publicAdapter).not.toHaveBeenCalled();
});

test('keeps the session when the renewal after a rejected request fails on the server', async () => {
  signIn();
  protectedAdapter.mockImplementation((config) => reject(config, 401));
  publicAdapter.mockImplementation((config) => reject(config, 500));

  await expect(getData()).rejects.toThrow('rejected');

  expect(protectedAdapter).toHaveBeenCalledOnce();
  expect(getRefreshToken()).toBe(tokens.refresh.token);
});

test('removes the tokens when the server rejects the renewed access token too', async () => {
  signIn();
  protectedAdapter.mockImplementation((config) => reject(config, 401));

  await expect(getData()).rejects.toThrow('rejected');

  expect(protectedAdapter).toHaveBeenCalledTimes(2);
  expect(getAccessToken()).toBeUndefined();
  expect(getRefreshToken()).toBeUndefined();
});

test('keeps a new session when the access token of the old one is rejected late', async () => {
  signIn();
  protectedAdapter.mockImplementation((config) => {
    signInAgain();

    return reject(config, 401);
  });

  await expect(getData()).rejects.toThrow('rejected');

  expect(protectedAdapter).toHaveBeenCalledOnce();
  expect(getRefreshToken()).toBe(newRefreshToken.token);
});

test.each([400, 401])(
  'keeps a new session when the renewal of the old one is rejected late with %i',
  async (status) => {
    saveToken(REFRESH_TOKEN, tokens.refresh);
    publicAdapter.mockImplementation((config) => {
      signInAgain();

      return reject(config, status);
    });

    await expect(getData()).rejects.toThrow('rejected');

    expect(getRefreshToken()).toBe(newRefreshToken.token);
  },
);

test('keeps the tokens when the server answers a usual request with 400', async () => {
  signIn();
  protectedAdapter.mockImplementation((config) => reject(config, 400));

  await expect(getData()).rejects.toThrow('rejected');

  expect(getRefreshToken()).toBe(tokens.refresh.token);
});

test('does not print a failed request, which carries the password and the tokens', async () => {
  const log = vi.spyOn(console, 'error');
  publicAdapter.mockImplementation((config) => reject(config, 422));
  protectedAdapter.mockImplementation((config) => reject(config, 500));

  await expect(apiRequest({ method: 'POST', url: '/auth/login' })).rejects.toThrow('rejected');
  await expect(getData()).rejects.toThrow('rejected');

  expect(log).not.toHaveBeenCalled();
  log.mockRestore();
});

test('does not bring the access token back after a logout during the renewal', async () => {
  saveToken(REFRESH_TOKEN, tokens.refresh);
  publicAdapter.mockImplementation((config) => {
    removeTokens();

    return Promise.resolve(respond(config, renewedToken));
  });

  await getData();

  expect(getAccessToken()).toBeUndefined();
});
