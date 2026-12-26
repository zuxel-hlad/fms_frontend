import { LogOut } from 'lucide-react';
import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { useLogout } from '@/entities/auth';
import { getRefreshToken } from '@/shared/api';
import { IconButton } from '@/shared/kit';

export function LogoutButton(): JSX.Element | null {
  const t = useTranslations<'auth'>('auth');
  const { logout } = useLogout();

  if (!getRefreshToken()) return null;

  return (
    <IconButton
      aria-label={t('logout')}
      title={t('logout')}
      onClick={logout}
    >
      <LogOut />
    </IconButton>
  );
}
