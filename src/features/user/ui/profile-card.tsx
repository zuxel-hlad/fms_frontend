import { ShieldCheck } from 'lucide-react';
import type { JSX, ReactNode } from 'react';
import { useTranslations } from 'use-intl';

import { type AuthUser, getInitials } from '@/entities/user';
import { SectionCard } from '@/shared/kit';

interface ProfileCardProps {
  user: AuthUser;
  children: ReactNode;
}

export function ProfileCard({ user, children }: ProfileCardProps): JSX.Element {
  const t = useTranslations<'user'>('user');

  return (
    <SectionCard className="flex flex-col gap-4">
      <div className="flex flex-1 flex-wrap items-center gap-4 xl:flex-col xl:flex-nowrap xl:justify-center xl:gap-6 xl:text-center">
        <span
          aria-hidden="true"
          className="flex size-22 shrink-0 items-center justify-center rounded-full border-3 border-info bg-info-soft text-[28px] font-bold text-info xl:size-32 xl:text-[42px]"
        >
          {getInitials(user)}
        </span>
        <div className="flex max-w-full min-w-0 flex-col items-start gap-1.5 xl:items-center xl:gap-2">
          <h2 className="text-[22px] font-bold wrap-anywhere">
            {user.firstName} {user.lastName}
          </h2>
          <span className="text-sm wrap-anywhere text-subtle-foreground">{user.email}</span>
          <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-info-soft px-3 text-[13px] font-bold text-info">
            <ShieldCheck
              aria-hidden="true"
              className="size-3.5"
            />
            {t('role')}
          </span>
        </div>
      </div>
      <div className="flex justify-center border-t border-card-border pt-4">{children}</div>
    </SectionCard>
  );
}
