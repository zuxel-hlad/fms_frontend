import { ChevronLeft } from 'lucide-react';
import type { JSX } from 'react';
import { Link } from 'react-router';
import { useTranslations } from 'use-intl';

import { useAuthUser } from '@/entities/user';
import { AuthCard, ChangePasswordForm } from '@/features/auth';

export function ChangePasswordPage(): JSX.Element {
  const t = useTranslations();
  const { user } = useAuthUser();

  return (
    <AuthCard
      title={t('auth.changePasswordTitle')}
      subtitle={user?.email ?? ''}
      header={
        <Link
          to="/profile"
          className="-ml-1.5 flex h-11 items-center gap-1 self-start rounded-lg font-semibold lg:hidden"
        >
          <ChevronLeft
            aria-hidden="true"
            className="size-5.5"
          />
          {t('router.profile.title')}
        </Link>
      }
    >
      <ChangePasswordForm email={user?.email ?? ''} />
    </AuthCard>
  );
}
