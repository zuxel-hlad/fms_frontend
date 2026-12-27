import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { type ExtraIngredient, useExtraIngredientForm } from '@/entities/extra-ingredient';
import { ActionButton, FormField } from '@/shared/kit';

const parseNumber = (value: string | number): number => (String(value).trim() ? Number(value) : NaN);

interface ExtraIngredientFormProps {
  extraIngredient?: ExtraIngredient;
  onClose: () => void;
}

export function ExtraIngredientForm({ extraIngredient, onClose }: ExtraIngredientFormProps): JSX.Element {
  const t = useTranslations();
  const { register, errors, isUnchanged, isSaving, onSubmit } = useExtraIngredientForm(extraIngredient, onClose);

  const submitLabel = extraIngredient ? t('kit.save') : t('kit.create');
  const savingLabel = extraIngredient ? t('kit.saving') : t('kit.creating');

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      className="flex flex-col gap-3"
    >
      <div className="grid grid-cols-2 gap-x-3 gap-y-2">
        <FormField
          {...register('nameUa')}
          label={t('noun.nameUa')}
          autoComplete="off"
          readOnly={isSaving}
          error={errors.nameUa}
        />
        <FormField
          {...register('nameEn')}
          label={t('noun.nameEn')}
          autoComplete="off"
          readOnly={isSaving}
          error={errors.nameEn}
        />
        <FormField
          {...register('calories', { setValueAs: parseNumber })}
          label={t('noun.calories')}
          inputMode="numeric"
          autoComplete="off"
          readOnly={isSaving}
          error={errors.calories}
        />
        <FormField
          {...register('price', { setValueAs: parseNumber })}
          label={t('noun.price')}
          inputMode="numeric"
          autoComplete="off"
          readOnly={isSaving}
          error={errors.price}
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
          {isSaving ? savingLabel : submitLabel}
        </ActionButton>
      </div>
    </form>
  );
}
