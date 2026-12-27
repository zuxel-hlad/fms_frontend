import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import type { AuthUser } from '@/entities/user';
import { ActionButton, FormField, SectionCard } from '@/shared/kit';

interface PersonalDataSectionProps {
  user: AuthUser;
}

export function PersonalDataSection({ user }: PersonalDataSectionProps): JSX.Element {
  const t = useTranslations();

  return (
    <SectionCard className="flex flex-col gap-4">
      <h2 className="text-xl font-semibold">{t('user.personalData')}</h2>
      <div className="grid gap-x-4 gap-y-2 lg:grid-cols-2">
        <FormField
          type="email"
          label={t('noun.email')}
          autoComplete="email"
          defaultValue={user.email}
        />
        <FormField
          label={t('noun.firstName')}
          autoComplete="given-name"
          defaultValue={user.firstName}
        />
        <FormField
          label={t('noun.lastName')}
          autoComplete="family-name"
          defaultValue={user.lastName}
        />
        <FormField
          type="tel"
          label={t('noun.phone')}
          autoComplete="tel"
          defaultValue={user.phone}
        />
      </div>
      <div className="flex flex-wrap justify-end gap-2.5">
        <ActionButton
          type="button"
          variant="outline"
        >
          {t('kit.cancel')}
        </ActionButton>
        <ActionButton type="button">{t('kit.save')}</ActionButton>
      </div>
    </SectionCard>
  );
}
