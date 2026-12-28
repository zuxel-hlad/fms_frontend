import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { type Client, useClientForm } from '@/entities/client';
import { ActionButton, FormField } from '@/shared/kit';
import { parseNumber } from '@/shared/lib/parse-number';

interface ClientFormProps {
  client: Client;
  onClose: () => void;
}

export function ClientForm({ client, onClose }: ClientFormProps): JSX.Element {
  const t = useTranslations();
  const { register, errors, isUnchanged, isSaving, onSubmit } = useClientForm(client, onClose);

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
        <FormField
          {...register('bonuses', { setValueAs: parseNumber })}
          label={t('client.bonuses')}
          inputMode="numeric"
          autoComplete="off"
          readOnly={isSaving}
          error={errors.bonuses}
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
      <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:*:flex-1">
        <ActionButton
          type="button"
          variant="outline"
          disabled={isSaving}
          onClick={onClose}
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
  );
}
