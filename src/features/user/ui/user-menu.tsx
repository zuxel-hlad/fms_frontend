import { CircleUserRound, LogOut } from 'lucide-react';
import { type JSX, useRef } from 'react';
import { useTranslations } from 'use-intl';

import { useLogout } from '@/entities/auth';
import { getRefreshToken } from '@/shared/api';
import { IconButton } from '@/shared/kit';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/shared/ui/dropdown-menu';

import { ProfileMenuItem } from './profile-menu-item';

const ITEM_CLASS_NAME = 'flex h-11 cursor-pointer gap-2.5 px-3 text-[15px]';

export function UserMenu(): JSX.Element | null {
  const t = useTranslations();
  const { logout } = useLogout();
  const isLogoutRequestedRef = useRef<boolean>(false);

  const requestLogout = (): void => {
    isLogoutRequestedRef.current = true;
  };

  const logoutAfterMenuClose = (): void => {
    if (isLogoutRequestedRef.current) {
      isLogoutRequestedRef.current = false;
      logout();
    }
  };

  if (!getRefreshToken()) return null;

  return (
    <DropdownMenu onOpenChangeComplete={logoutAfterMenuClose}>
      <DropdownMenuTrigger
        render={
          <IconButton
            aria-label={t('user.menu')}
            title={t('user.menu')}
          />
        }
      >
        <CircleUserRound />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-52"
      >
        <ProfileMenuItem className={ITEM_CLASS_NAME} />
        <DropdownMenuItem
          variant="destructive"
          className={ITEM_CLASS_NAME}
          onClick={requestLogout}
        >
          <LogOut />
          {t('auth.logout')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
