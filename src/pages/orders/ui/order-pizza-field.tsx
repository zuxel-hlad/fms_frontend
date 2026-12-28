import type { JSX } from 'react';
import { type Control, useController } from 'react-hook-form';
import { useTranslations } from 'use-intl';

import type { OrderValues } from '@/entities/order';
import type { Pizza } from '@/entities/pizza';
import { ComboboxField } from '@/shared/kit';

interface OrderPizzaFieldProps {
  index: number;
  pizzas: Pizza[];
  control: Control<OrderValues>;
  isDisabled: boolean;
  error?: string;
}

export function OrderPizzaField({ index, pizzas, control, isDisabled, error }: OrderPizzaFieldProps): JSX.Element {
  const t = useTranslations();
  const {
    field: { ref, value: pizzaId, onChange },
  } = useController<OrderValues, `pizzas.${number}.pizzaId`>({
    control,
    name: `pizzas.${index}.pizzaId`,
  });

  const selectedPizza = pizzas.find(({ id }) => id === pizzaId) ?? null;
  const isPizzaRemoved = pizzaId > 0 && !selectedPizza;
  const fieldError = isPizzaRemoved ? t('order.pizzaRemoved') : error;

  return (
    <ComboboxField<Pizza>
      ref={ref}
      label={t('order.pizza', { number: index + 1 })}
      placeholder={t('order.pizzaHint')}
      emptyText={t('pizza.nothingFound')}
      value={selectedPizza}
      items={pizzas}
      isDisabled={isDisabled}
      error={fieldError}
      getItemLabel={({ nameUa, nameEn }) => t('order.pizzaName', { nameUa, nameEn })}
      onSelect={(pizza) => onChange(pizza?.id ?? 0)}
    />
  );
}
