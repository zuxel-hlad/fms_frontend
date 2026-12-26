import { LogOut } from 'lucide-react';
import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { getRefreshToken, removeTokens } from '@/shared/api';
import { IconButton } from '@/shared/kit';

export function LogoutButton(): JSX.Element | null {
  const t = useTranslations<'auth'>('auth');

  if (!getRefreshToken()) return null;

  return (
    <IconButton
      aria-label={t('logout')}
      title={t('logout')}
      onClick={removeTokens}
    >
      <LogOut />
    </IconButton>
  );
}
