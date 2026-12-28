import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { useExtraIngredients } from '@/entities/extra-ingredient';
import type { Order } from '@/entities/order';
import { usePizzas } from '@/entities/pizza';
import { ActionButton, SkeletonBar } from '@/shared/kit';

import { OrderForm } from './order-form';

const WHOLE_MENU = { page: 1, pageSize: 1000 };

interface OrderFormLoaderProps {
  order?: Order;
  onSaved: () => void;
  onCancel: () => void;
}

export function OrderFormLoader({ order, onSaved, onCancel }: OrderFormLoaderProps): JSX.Element {
  const t = useTranslations();
  const { pagedPizzas, isPizzasFailed, reloadPizzas } = usePizzas(WHOLE_MENU);
  const { extraIngredients, isExtraIngredientsFailed, isExtraIngredientsChecked, reloadExtraIngredients } =
    useExtraIngredients();

  const isMenuFailed = isPizzasFailed || isExtraIngredientsFailed;

  const reloadMenu = (): void => {
    reloadPizzas();
    reloadExtraIngredients();
  };

  if (pagedPizzas && extraIngredients && isExtraIngredientsChecked) {
    return (
      <OrderForm
        order={order}
        pizzas={pagedPizzas.content}
        extraIngredients={extraIngredients}
        onSaved={onSaved}
        onCancel={onCancel}
      />
    );
  }

  if (isMenuFailed) {
    return (
      <div
        role="alert"
        className="flex flex-col gap-4 py-4 text-center"
      >
        <p>{t('order.menuFailed')}</p>
        <ActionButton onClick={reloadMenu}>{t('kit.retry')}</ActionButton>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-label={t('kit.loading')}
      className="flex flex-col gap-6 py-4"
    >
      <SkeletonBar className="w-full" />
      <SkeletonBar className="w-2/3" />
      <SkeletonBar className="w-full" />
    </div>
  );
}
