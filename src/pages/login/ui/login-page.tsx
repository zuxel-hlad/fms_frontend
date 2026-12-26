import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { LoginForm } from '@/features/auth';

export function LoginPage(): JSX.Element {
  const t = useTranslations<'auth'>('auth');

  return (
    <main className="flex flex-1 justify-center px-4 pt-2 pb-8 lg:items-center lg:px-8 lg:py-12">
      <div className="flex w-full max-w-110 flex-col gap-4.5 lg:rounded-3xl lg:border lg:border-card-border lg:bg-card lg:p-9 lg:shadow-lg">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-[28px] leading-tight font-bold lg:text-3xl">{t('title')}</h1>
          <p className="text-[15px] leading-5.5 text-subtle-foreground">{t('subtitle')}</p>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
