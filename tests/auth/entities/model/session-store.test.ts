import { useSessionStore } from '@/entities/auth/model/session-store';

afterEach(() => {
  useSessionStore.getState().signOut();
  localStorage.clear();
});

test('signs in, saves the session and signs out', () => {
  useSessionStore.getState().signIn();

  expect(useSessionStore.getState().isAuthenticated).toBe(true);
  expect(localStorage.getItem('app-session')).toContain('"isAuthenticated":true');

  useSessionStore.getState().signOut();

  expect(useSessionStore.getState().isAuthenticated).toBe(false);
});

test('ignores a malformed saved session', async () => {
  localStorage.setItem('app-session', JSON.stringify({ state: { isAuthenticated: 'yes' }, version: 0 }));

  await useSessionStore.persist.rehydrate();

  expect(useSessionStore.getState().isAuthenticated).toBe(false);
});
