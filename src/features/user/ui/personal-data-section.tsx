import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { type AuthUser, usePersonalDataForm } from '@/entities/user';
import { ActionButton, FormField, SectionCard } from '@/shared/kit';

interface PersonalDataSectionProps {
  user: AuthUser;
}

export function PersonalDataSection({ user }: PersonalDataSectionProps): JSX.Element {
  const t = useTranslations();
  const { register, errors, isUnchanged, isSaving, cancelChanges, onSubmit } = usePersonalDataForm(user);

  return (
    <SectionCard>
      <form
        noValidate
        onSubmit={onSubmit}
        className="flex flex-col gap-4"
      >
        <h2 className="text-xl font-semibold">{t('user.personalData')}</h2>
        <div className="grid gap-x-4 gap-y-2 lg:grid-cols-2">
          <FormField
            {...register('email')}
            type="email"
            label={t('noun.email')}
            autoComplete="email"
            readOnly={isSaving}
            error={errors.email}
          />
          <FormField
            {...register('firstName')}
            label={t('noun.firstName')}
            autoComplete="given-name"
            readOnly={isSaving}
            error={errors.firstName}
          />
          <FormField
            {...register('lastName')}
            label={t('noun.lastName')}
            autoComplete="family-name"
            readOnly={isSaving}
            error={errors.lastName}
          />
          <FormField
            {...register('phone')}
            type="tel"
            label={t('noun.phone')}
            autoComplete="tel"
            readOnly={isSaving}
            error={errors.phone}
          />
        </div>
        <div className="flex flex-wrap justify-end gap-2.5">
          <ActionButton
            type="button"
            variant="outline"
            disabled={isUnchanged || isSaving}
            onClick={cancelChanges}
          >
            {t('kit.cancel')}
          </ActionButton>
          <ActionButton
            type="submit"
            disabled={isUnchanged}
            isLoading={isSaving}
          >
            {t(isSaving ? 'kit.saving' : 'kit.save')}
          </ActionButton>
        </div>
      </form>
    </SectionCard>
  );
}
