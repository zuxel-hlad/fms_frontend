import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Theme = 'light' | 'dark';

interface ThemeState {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

function isTheme(value: unknown): value is Theme {
  return value === 'light' || value === 'dark';
}

function applyTheme({ theme }: ThemeState): void {
  document.documentElement.classList.toggle('dark', theme === 'dark');
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      theme: window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
      setTheme: (theme) => set({ theme }),
    }),
    {
      name: 'app-theme',
      merge: (persisted, current) => {
        const theme = (persisted as Partial<ThemeState> | undefined)?.theme;
        return isTheme(theme) ? { ...current, theme } : current;
      },
    },
  ),
);

applyTheme(useThemeStore.getState());
useThemeStore.subscribe(applyTheme);
