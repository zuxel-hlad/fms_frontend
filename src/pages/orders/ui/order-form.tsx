import { Plus } from 'lucide-react';
import { type JSX, useRef } from 'react';
import { useTranslations } from 'use-intl';

import type { ExtraIngredient } from '@/entities/extra-ingredient';
import { type Order, ORDER_BONUSES, useOrderForm } from '@/entities/order';
import type { Pizza } from '@/entities/pizza';
import { ActionButton, ChoiceGroup, FormField, WarningNote } from '@/shared/kit';

import { OrderClientField } from './order-client-field';
import { OrderPizzaRow } from './order-pizza-row';

interface OrderFormProps {
  order?: Order;
  pizzas: Pizza[];
  extraIngredients: ExtraIngredient[];
  onSaved: () => void;
  onCancel: () => void;
}

export function OrderForm({ order, pizzas, extraIngredients, onSaved, onCancel }: OrderFormProps): JSX.Element {
  const t = useTranslations();
  const {
    control,
    register,
    errors,
    pizzaRows,
    paymentTypes,
    isExtraRemoved,
    isPaymentBonusGranted,
    isPaymentBonusRevoked,
    isPizzasLocked,
    isUnchanged,
    isSaving,
    setClient,
    addPizza,
    removePizza,
    onSubmit,
  } = useOrderForm({ order, menuExtrasIds: extraIngredients.map(({ id }) => id), onFinish: onSaved });
  const addPizzaButtonRef = useRef<HTMLButtonElement>(null);

  const paymentChoices = paymentTypes.map((type) => ({ value: type, label: t(`order.payments.${type}`) }));
  const submitText = order ? t(isSaving ? 'kit.saving' : 'kit.save') : t(isSaving ? 'kit.creating' : 'kit.create');

  const removedExtrasNote = isExtraRemoved ? t('order.extrasRemoved') : undefined;
  const pizzasNote = isPizzasLocked ? t('order.pizzasLocked') : removedExtrasNote;

  const removePizzaRow = (index: number): void => {
    removePizza(index);
    addPizzaButtonRef.current?.focus();
  };

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      className="flex flex-col gap-3"
    >
      {!order && (
        <OrderClientField
          isDisabled={isSaving}
          onSelect={setClient}
        />
      )}
      <div className="grid gap-x-3 gap-y-2 sm:grid-cols-2">
        <FormField
          {...register('username')}
          label={t('noun.firstName')}
          autoComplete="off"
          readOnly={isSaving}
          error={errors.username}
        />
        <FormField
          {...register('primaryPhone')}
          type="tel"
          label={t('noun.phone')}
          autoComplete="off"
          readOnly={isSaving}
          error={errors.primaryPhone}
        />
      </div>
      <ChoiceGroup
        {...register('paymentType')}
        type="radio"
        label={t('order.payment')}
        choices={paymentChoices}
        disabled={isSaving}
      />
      {isPaymentBonusGranted && <WarningNote>{t('order.bonusesEarned', { count: ORDER_BONUSES })}</WarningNote>}
      {isPaymentBonusRevoked && <WarningNote>{t('order.bonusesRevokedText', { count: ORDER_BONUSES })}</WarningNote>}
      <fieldset className="flex min-w-0 flex-col gap-3">
        <legend className="mb-2 text-sm font-bold">{t('order.pizzas')}</legend>
        {pizzasNote && <p className="text-sm text-muted-foreground">{pizzasNote}</p>}
        {pizzaRows.map((row, index) => (
          <OrderPizzaRow
            key={row.key}
            row={row}
            index={index}
            pizzas={pizzas}
            extraIngredients={extraIngredients}
            control={control}
            register={register}
            isDisabled={isSaving || isPizzasLocked}
            isRemovable={pizzaRows.length > 1 && !isPizzasLocked}
            onRemove={removePizzaRow}
          />
        ))}
        {!isPizzasLocked && (
          <ActionButton
            ref={addPizzaButtonRef}
            type="button"
            variant="outline"
            disabled={isSaving}
            className="h-11 border-dashed border-input text-sm text-accent-foreground"
            onClick={addPizza}
          >
            <Plus strokeWidth={2.5} />
            {t('order.addPizza')}
          </ActionButton>
        )}
      </fieldset>
      <FormField
        {...register('comment')}
        label={t('order.comment')}
        autoComplete="off"
        readOnly={isSaving}
      />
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
          disabled={Boolean(order) && isUnchanged}
          isLoading={isSaving}
        >
          {submitText}
        </ActionButton>
      </div>
    </form>
  );
}
