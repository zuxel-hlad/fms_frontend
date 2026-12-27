import { UserRound } from 'lucide-react';
import type { JSX } from 'react';
import { Link } from 'react-router';
import { useTranslations } from 'use-intl';

import { Role, useAuthUser } from '@/entities/user';
import { DropdownMenuItem } from '@/shared/ui/dropdown-menu';

interface ProfileMenuItemProps {
  className?: string;
}

export function ProfileMenuItem({ className }: ProfileMenuItemProps): JSX.Element | null {
  const t = useTranslations<'user'>('user');
  const { user } = useAuthUser();

  const isClientAccount = user?.role === Role.CLIENT;

  if (isClientAccount) return null;

  return (
    <DropdownMenuItem
      render={<Link to="/profile" />}
      className={className}
    >
      <UserRound />
      {t('myProfile')}
    </DropdownMenuItem>
  );
}
