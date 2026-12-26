import { AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';

import {
  ACCESS_TOKEN,
  apiRequest,
  getAccessToken,
  getRefreshToken,
  interceptedApiRequest,
  REFRESH_TOKEN,
  removeTokens,
  saveToken,
} from '@/shared/api';
import { interceptedInstance } from '@/shared/api/intercepted-instance';
import { publicInstance } from '@/shared/api/public-instance';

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

beforeEach(() => {
  publicInstance.defaults.adapter = publicAdapter;
  interceptedInstance.defaults.adapter = protectedAdapter;
  publicAdapter.mockReset().mockImplementation((config) => {
    return Promise.resolve(respond(config, { token: 'header.renewed.sign', expiresIn: 3600 }));
  });
  protectedAdapter.mockReset().mockImplementation((config) => Promise.resolve(respond(config, 'data')));
});

afterEach(() => {
  removeTokens();
});

test('sends no token with a plain request', async () => {
  saveToken(ACCESS_TOKEN, { token: 'header.access.sign', expiresIn: 3600 });

  await apiRequest({ url: '/auth/login' });

  expect(publicAdapter.mock.lastCall?.[0].headers.Authorization).toBeUndefined();
});

test('sends the access token in the Token scheme', async () => {
  saveToken(ACCESS_TOKEN, { token: 'header.access.sign', expiresIn: 3600 });

  await expect(getData()).resolves.toBe('data');

  expect(getSentHeader()).toBe('Token header.access.sign');
  expect(publicAdapter).not.toHaveBeenCalled();
});

test('sends no header without tokens', async () => {
  await getData();

  expect(getSentHeader()).toBeUndefined();
  expect(publicAdapter).not.toHaveBeenCalled();
});

test('renews the access token once for parallel requests', async () => {
  saveToken(REFRESH_TOKEN, { token: 'header.refresh.sign', expiresIn: 3600 });

  await Promise.all([getData(), getData()]);

  expect(publicAdapter).toHaveBeenCalledTimes(1);
  expect(publicAdapter.mock.lastCall?.[0].url).toBe('/token/renew');
  expect(publicAdapter.mock.lastCall?.[0].data).toBe(JSON.stringify({ token: 'header.refresh.sign' }));
  expect(getSentHeader()).toBe('Token header.renewed.sign');
  expect(getAccessToken()).toBe('header.renewed.sign');
});

test.each([400, 401])('removes the tokens when the renewal answers %i', async (status) => {
  saveToken(REFRESH_TOKEN, { token: 'header.refresh.sign', expiresIn: 3600 });
  publicAdapter.mockImplementation((config) => reject(config, status));

  await expect(getData()).rejects.toThrow('rejected');

  expect(getRefreshToken()).toBeUndefined();
  expect(protectedAdapter).not.toHaveBeenCalled();
});

test('keeps the refresh token on a server error and renews again next time', async () => {
  saveToken(REFRESH_TOKEN, { token: 'header.refresh.sign', expiresIn: 3600 });
  publicAdapter.mockImplementationOnce((config) => reject(config, 500));

  await expect(getData()).rejects.toThrow('rejected');
  expect(getRefreshToken()).toBe('header.refresh.sign');

  await expect(getData()).resolves.toBe('data');
  expect(publicAdapter).toHaveBeenCalledTimes(2);
});

test('does not bring the access token back after a logout during the renewal', async () => {
  saveToken(REFRESH_TOKEN, { token: 'header.refresh.sign', expiresIn: 3600 });
  publicAdapter.mockImplementation((config) => {
    removeTokens();

    return Promise.resolve(respond(config, { token: 'header.renewed.sign', expiresIn: 3600 }));
  });

  await getData();

  expect(getAccessToken()).toBeUndefined();
});
