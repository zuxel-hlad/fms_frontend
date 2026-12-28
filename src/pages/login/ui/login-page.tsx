import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { AuthCard, LoginForm } from '@/features/auth';

export function LoginPage(): JSX.Element {
  const t = useTranslations<'auth'>('auth');

  return (
    <AuthCard
      title={t('title')}
      subtitle={t('subtitle')}
    >
      <LoginForm />
    </AuthCard>
  );
}
