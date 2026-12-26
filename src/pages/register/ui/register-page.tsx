import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { AuthCard, RegisterForm } from '@/features/auth';

export function RegisterPage(): JSX.Element {
  const t = useTranslations<'auth'>('auth');

  return (
    <AuthCard
      title={t('registerTitle')}
      subtitle={t('registerSubtitle')}
    >
      <RegisterForm />
    </AuthCard>
  );
}
