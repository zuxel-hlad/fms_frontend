import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { type Admin, useAdminForm } from '@/entities/admin';
import { PasswordField, PasswordStrength } from '@/features/auth';
import { ActionButton, FormField } from '@/shared/kit';

interface AdminFormProps {
  admin?: Admin;
  onSaved: () => void;
  onCancel: () => void;
}

export function AdminForm({ admin, onSaved, onCancel }: AdminFormProps): JSX.Element {
  const t = useTranslations();
  const { register, errors, passwordStrength, passwordLength, isUnchanged, isSaving, onSubmit } = useAdminForm(
    admin,
    onSaved,
  );

  const submitLabel = admin ? t('kit.save') : t('kit.create');
  const savingLabel = admin ? t('kit.saving') : t('kit.creating');

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      className="flex flex-col gap-3"
    >
      <div className="grid gap-x-3 gap-y-2 sm:grid-cols-2">
        <FormField
          {...register('firstName')}
          label={t('noun.firstName')}
          autoComplete="off"
          readOnly={isSaving}
          error={errors.firstName}
        />
        <FormField
          {...register('lastName')}
          label={t('noun.lastName')}
          autoComplete="off"
          readOnly={isSaving}
          error={errors.lastName}
        />
        <FormField
          {...register('email')}
          type="email"
          label={t('noun.email')}
          autoComplete="off"
          readOnly={isSaving}
          error={errors.email}
        />
        <FormField
          {...register('phone')}
          type="tel"
          label={t('noun.phone')}
          autoComplete="off"
          readOnly={isSaving}
          error={errors.phone}
        />
      </div>
      {!admin && (
        <div className="flex flex-col gap-2">
          <PasswordField
            {...register('password')}
            label={t('auth.password')}
            autoComplete="new-password"
            readOnly={isSaving}
            error={errors.password}
          />
          <PasswordStrength
            level={passwordStrength}
            length={passwordLength}
          />
        </div>
      )}
      <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:*:flex-1">
        <ActionButton
          type="button"
          variant="outline"
          disabled={isSaving}
          onClick={onCancel}
        >
          {t('kit.cancel')}
        </ActionButton>
        <ActionButton
          type="submit"
          disabled={isUnchanged}
          isLoading={isSaving}
        >
          {isSaving ? savingLabel : submitLabel}
        </ActionButton>
      </div>
    </form>
  );
}
