import { Lock } from 'lucide-react';
import type { JSX } from 'react';
import { Link } from 'react-router';
import { useTranslations } from 'use-intl';

import { SectionCard, WarningNote } from '@/shared/kit';
import { cn } from '@/shared/lib/utils';
import { buttonVariants } from '@/shared/ui/button';

export function SecuritySection(): JSX.Element {
  const t = useTranslations<'auth'>('auth');

  return (
    <SectionCard className="flex flex-col gap-3.5">
      <h2 className="text-xl font-semibold">{t('security')}</h2>
      <div className="flex flex-wrap items-center gap-3.5">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-muted text-subtle-foreground">
          <Lock
            aria-hidden="true"
            className="size-5"
          />
        </span>
        <span className="mr-auto text-[15px] font-semibold">{t('password')}</span>
        <Link
          to="/profile/password"
          className={cn(buttonVariants({ variant: 'outline', size: 'action' }))}
        >
          {t('changePassword')}
        </Link>
      </div>
      <WarningNote>{t('passwordChangeWarning')}</WarningNote>
    </SectionCard>
  );
}
