import { useThemeStore } from '@/shared/theme';

const loadStore = async (): Promise<typeof useThemeStore> => {
  vi.resetModules();
  return (await import('@/shared/theme')).useThemeStore;
};

beforeEach(() => {
  localStorage.clear();
});

test.each([
  [true, 'dark'],
  [false, 'light'],
])('without a saved theme uses the system one (prefers dark: %s)', async (matches, expected) => {
  vi.mocked(window.matchMedia).mockReturnValueOnce({ matches } as MediaQueryList);

  const store = await loadStore();

  expect(store.getState().theme).toBe(expected);
  expect(document.documentElement.classList.contains('dark')).toBe(matches);
});

test.each([
  ['dark', 'dark'],
  ['purple', 'light'],
])('stored theme %s becomes %s', async (stored, expected) => {
  localStorage.setItem('app-theme', JSON.stringify({ state: { theme: stored }, version: 0 }));

  const store = await loadStore();

  expect(store.getState().theme).toBe(expected);
  expect(document.documentElement.classList.contains('dark')).toBe(expected === 'dark');
});

test('saves the chosen theme and applies it to the page', () => {
  useThemeStore.getState().setTheme('dark');

  expect(document.documentElement).toHaveClass('dark');
  expect(localStorage.getItem('app-theme')).toContain('"theme":"dark"');
});
