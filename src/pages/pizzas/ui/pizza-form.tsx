import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { type Pizza, usePizzaForm } from '@/entities/pizza';
import { ActionButton, FormField } from '@/shared/kit';
import { parseNumber } from '@/shared/lib/parse-number';

import { PizzaIngredientFields } from './pizza-ingredient-fields';
import { PizzaPhoto } from './pizza-photo';

interface PizzaFormProps {
  pizza?: Pizza;
  onSaved: () => void;
  onCancel: () => void;
}

export function PizzaForm({ pizza, onSaved, onCancel }: PizzaFormProps): JSX.Element {
  const t = useTranslations();
  const {
    register,
    errors,
    ingredientRows,
    previewUrl,
    isUnchanged,
    isSaving,
    addIngredient,
    removeIngredient,
    onSubmit,
  } = usePizzaForm(pizza, onSaved);

  const submitLabel = pizza ? t('kit.save') : t('kit.create');
  const savingLabel = pizza ? t('kit.saving') : t('kit.creating');

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      className="flex flex-col gap-3"
    >
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
        <PizzaPhoto
          imgUrl={previewUrl}
          className="size-24"
        />
        <FormField
          {...register('imgUrl')}
          type="url"
          label={t('pizza.imgUrl')}
          placeholder="https://"
          autoComplete="off"
          readOnly={isSaving}
          error={errors.imgUrl}
        />
      </div>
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
      <PizzaIngredientFields
        rows={ingredientRows}
        isSaving={isSaving}
        register={register}
        onAdd={addIngredient}
        onRemove={removeIngredient}
      />
      <div className="mt-2 flex flex-col-reverse gap-2.5 sm:flex-row sm:*:flex-1">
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
