import { X } from 'lucide-react';
import type { JSX } from 'react';
import type { Control, UseFormRegister } from 'react-hook-form';
import { useTranslations } from 'use-intl';

import type { ExtraIngredient } from '@/entities/extra-ingredient';
import { type OrderedPizzaRow, type OrderValues, PizzaCrust } from '@/entities/order';
import type { Pizza } from '@/entities/pizza';
import { ChoiceGroup, FormField, IconButton } from '@/shared/kit';
import { parseNumber } from '@/shared/lib/parse-number';

import { OrderPizzaField } from './order-pizza-field';

interface OrderPizzaRowProps {
  row: OrderedPizzaRow;
  index: number;
  pizzas: Pizza[];
  extraIngredients: ExtraIngredient[];
  control: Control<OrderValues>;
  register: UseFormRegister<OrderValues>;
  isDisabled: boolean;
  isRemovable: boolean;
  onRemove: (index: number) => void;
}

export function OrderPizzaRow({
  row,
  index,
  pizzas,
  extraIngredients,
  control,
  register,
  isDisabled,
  isRemovable,
  onRemove,
}: OrderPizzaRowProps): JSX.Element {
  const t = useTranslations<'order'>('order');

  const crusts = Object.values(PizzaCrust).map((crust) => ({ value: crust, label: t(`crusts.${crust}`) }));
  const extras = extraIngredients.map(({ id, nameUa, nameEn }) => ({
    value: id,
    label: t('pizzaName', { nameUa, nameEn }),
  }));

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border p-3">
      <div className="grid grid-cols-[minmax(0,1fr)_--spacing(24)_auto] items-start gap-x-2">
        <OrderPizzaField
          index={index}
          pizzas={pizzas}
          control={control}
          isDisabled={isDisabled}
          error={row.pizzaError}
        />
        <FormField
          {...register(`pizzas.${index}.count`, { setValueAs: parseNumber })}
          label={t('count')}
          inputMode="numeric"
          autoComplete="off"
          readOnly={isDisabled}
          error={row.countError}
        />
        {isRemovable && (
          <IconButton
            variant="ghost"
            aria-label={t('removePizza', { number: index + 1 })}
            disabled={isDisabled}
            className="mt-7.5 text-muted-foreground"
            onClick={() => onRemove(index)}
          >
            <X />
          </IconButton>
        )}
      </div>
      <ChoiceGroup
        {...register(`pizzas.${index}.crust`)}
        type="radio"
        label={t('crust')}
        choices={crusts}
        disabled={isDisabled}
      />
      {extras.length > 0 && (
        <ChoiceGroup
          {...register(`pizzas.${index}.extraIngredientsIds`)}
          type="checkbox"
          label={t('extras')}
          choices={extras}
          disabled={isDisabled}
        />
      )}
    </div>
  );
}
