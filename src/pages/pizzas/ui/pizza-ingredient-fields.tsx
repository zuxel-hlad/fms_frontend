import { Plus, X } from 'lucide-react';
import { type JSX, useRef } from 'react';
import type { UseFormRegister } from 'react-hook-form';
import { useTranslations } from 'use-intl';

import type { PizzaIngredientRow, PizzaValues } from '@/entities/pizza';
import { ActionButton, FormField, IconButton } from '@/shared/kit';

interface PizzaIngredientFieldsProps {
  rows: PizzaIngredientRow[];
  isSaving: boolean;
  register: UseFormRegister<PizzaValues>;
  onAdd: () => void;
  onRemove: (index: number) => void;
}

export function PizzaIngredientFields({
  rows,
  isSaving,
  register,
  onAdd,
  onRemove,
}: PizzaIngredientFieldsProps): JSX.Element {
  const t = useTranslations<'pizza'>('pizza');
  const addButtonRef = useRef<HTMLButtonElement>(null);

  const removeRow = (index: number): void => {
    onRemove(index);
    addButtonRef.current?.focus();
  };

  return (
    <fieldset className="flex min-w-0 flex-col">
      <legend className="mb-2 text-sm font-bold">{t('ingredients')}</legend>
      {rows.map(({ key, nameUaError, nameEnError }, index) => (
        <div
          key={key}
          className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-start gap-x-2"
        >
          <FormField
            {...register(`ingredients.${index}.nameUa`)}
            isLabelHidden
            label={t('ingredientUa', { number: index + 1 })}
            placeholder={t('ingredientUaHint')}
            autoComplete="off"
            readOnly={isSaving}
            error={nameUaError}
          />
          <FormField
            {...register(`ingredients.${index}.nameEn`)}
            isLabelHidden
            label={t('ingredientEn', { number: index + 1 })}
            placeholder={t('ingredientEnHint')}
            autoComplete="off"
            readOnly={isSaving}
            error={nameEnError}
          />
          <IconButton
            variant="ghost"
            aria-label={t('removeIngredient', { number: index + 1 })}
            disabled={isSaving}
            className="mt-1 text-muted-foreground"
            onClick={() => removeRow(index)}
          >
            <X />
          </IconButton>
        </div>
      ))}
      <ActionButton
        ref={addButtonRef}
        type="button"
        variant="outline"
        disabled={isSaving}
        className="h-11 border-dashed border-input text-sm text-accent-foreground"
        onClick={onAdd}
      >
        <Plus strokeWidth={2.5} />
        {t('addIngredient')}
      </ActionButton>
    </fieldset>
  );
}
