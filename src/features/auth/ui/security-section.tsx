import { Lock, TriangleAlert } from 'lucide-react';
import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { ActionButton, SectionCard } from '@/shared/kit';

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
        <ActionButton
          type="button"
          variant="outline"
        >
          {t('changePassword')}
        </ActionButton>
      </div>
      <p
        role="note"
        className="flex gap-2.5 rounded-lg bg-warning-soft px-3.5 py-3 text-[13px]"
      >
        <TriangleAlert
          aria-hidden="true"
          className="size-4.5 shrink-0 text-warning"
        />
        {t('passwordChangeWarning')}
      </p>
    </SectionCard>
  );
}
