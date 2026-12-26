import { Clock } from 'lucide-react';
import type { JSX } from 'react';
import { Link } from 'react-router';
import { useTranslations } from 'use-intl';

import { cn } from '@/shared/lib/utils';
import { buttonVariants } from '@/shared/ui/button';

import { AuthCard } from './auth-card';

export function SessionExpired(): JSX.Element {
  const t = useTranslations<'auth'>('auth');

  return (
    <AuthCard
      title={t('sessionExpiredTitle')}
      subtitle={t('sessionExpiredSubtitle')}
      header={
        <span className="flex size-14 items-center justify-center rounded-2xl bg-info-soft text-info">
          <Clock
            aria-hidden
            className="size-7"
          />
        </span>
      }
    >
      <Link
        to="/login"
        className={cn(buttonVariants({ size: 'action' }))}
      >
        {t('signInAgain')}
      </Link>
    </AuthCard>
  );
}
