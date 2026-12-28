import { LogOut } from 'lucide-react';
import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { useLogout } from '@/entities/auth';
import { Button } from '@/shared/ui/button';

export function LogoutButton(): JSX.Element {
  const t = useTranslations<'auth'>('auth');
  const { logout } = useLogout();

  return (
    <Button
      variant="ghost"
      size="action"
      className="text-destructive hover:bg-destructive-soft hover:text-destructive dark:hover:bg-destructive-soft"
      onClick={logout}
    >
      <LogOut />
      {t('logout')}
    </Button>
  );
}
