import { Moon, Sun } from 'lucide-react';
import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { IconButton, type IconButtonProps } from '@/shared/kit/icon-button';
import { type Theme, useThemeStore } from '@/shared/theme';

interface ThemeToggleProps {
  variant?: IconButtonProps['variant'];
  size?: IconButtonProps['size'];
  className?: string;
}

export function ThemeToggle(props: ThemeToggleProps): JSX.Element {
  const t = useTranslations<'kit'>('kit');
  const theme = useThemeStore<Theme>((state) => state.theme);
  const setTheme = useThemeStore<(theme: Theme) => void>((state) => state.setTheme);
  const isDark = theme === 'dark';

  return (
    <IconButton
      {...props}
      aria-label={t(isDark ? 'enableLightTheme' : 'enableDarkTheme')}
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
    >
      {isDark ? <Sun /> : <Moon />}
    </IconButton>
  );
}
