import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { type Client, useClientForm } from '@/entities/client';
import { PasswordField, PasswordStrength } from '@/features/auth';
import { ActionButton, FormField } from '@/shared/kit';
import { parseNumber } from '@/shared/lib/parse-number';

interface ClientFormProps {
  client?: Client;
  onSaved: () => void;
  onCancel: () => void;
}

export function ClientForm({ client, onSaved, onCancel }: ClientFormProps): JSX.Element {
  const t = useTranslations();
  const { register, errors, passwordStrength, passwordLength, isUnchanged, isSaving, onSubmit } = useClientForm(
    client,
    onSaved,
  );

  const submitLabel = client ? t('kit.save') : t('kit.create');
  const savingLabel = client ? t('kit.saving') : t('kit.creating');

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      className="flex flex-col gap-3"
    >
      <div className="grid gap-x-3 gap-y-2 sm:grid-cols-2">
        <FormField
          {...register('username')}
          label={t('noun.firstName')}
          autoComplete="off"
          readOnly={isSaving}
          error={errors.username}
        />
        {client && (
          <FormField
            {...register('bonuses', { setValueAs: parseNumber })}
            label={t('client.bonuses')}
            inputMode="numeric"
            autoComplete="off"
            readOnly={isSaving}
            error={errors.bonuses}
          />
        )}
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
        {!client && (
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
      </div>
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
