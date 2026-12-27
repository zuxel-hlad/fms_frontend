import { act, renderHook } from '@testing-library/react';
import { signIn } from '@tests/session';
import type { JSX, ReactNode } from 'react';
import { MemoryRouter, useLocation } from 'react-router';

import { useLogout } from '@/entities/auth';
import { getRefreshToken } from '@/shared/api';

function Wrapper({ children }: { children: ReactNode }): JSX.Element {
  return <MemoryRouter initialEntries={['/']}>{children}</MemoryRouter>;
}

test('removes the tokens and opens the login page', () => {
  signIn();
  const { result } = renderHook(() => ({ ...useLogout(), location: useLocation() }), { wrapper: Wrapper });

  act(() => result.current.logout());

  expect(getRefreshToken()).toBeUndefined();
  expect(result.current.location.pathname).toBe('/login');
});

test('opens the password recovery page when asked to', () => {
  signIn();
  const { result } = renderHook(() => ({ ...useLogout('/reset'), location: useLocation() }), { wrapper: Wrapper });

  act(() => result.current.logout());

  expect(getRefreshToken()).toBeUndefined();
  expect(result.current.location.pathname).toBe('/reset');
});
