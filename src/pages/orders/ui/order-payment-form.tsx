import type { JSX } from 'react';
import { useFormatter, useTranslations } from 'use-intl';

import { ORDER_BONUSES, type OrderStatusChange, type PaymentType, useOrderPaymentForm } from '@/entities/order';
import { ActionButton, ChoiceGroup, WarningNote } from '@/shared/kit';

interface OrderPaymentFormProps {
  change: OrderStatusChange;
  isPending: boolean;
  onConfirm: (change: OrderStatusChange) => void;
  onCancel: () => void;
}

export function OrderPaymentForm({ change, isPending, onConfirm, onCancel }: OrderPaymentFormProps): JSX.Element {
  const t = useTranslations();
  const format = useFormatter();
  const { order, status } = change;

  const confirmPayment = (paymentType: PaymentType): void => onConfirm({ ...change, paymentType });

  const { register, paymentTypes, isPaymentChosen, isBonusExpected, onSubmit } = useOrderPaymentForm(
    order,
    confirmPayment,
  );

  const paymentChoices = paymentTypes.map((type) => ({ value: type, label: t(`order.payments.${type}`) }));

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      className="flex flex-col gap-4"
    >
      <p>{t('order.paymentSummary', { price: format.number(order.price), status: t(`order.statuses.${status}`) })}</p>
      <ChoiceGroup
        {...register('paymentType')}
        type="radio"
        label={t('order.paymentReceived')}
        choices={paymentChoices}
        disabled={isPending}
      />
      {isBonusExpected && <WarningNote>{t('order.bonusesEarned', { count: ORDER_BONUSES })}</WarningNote>}
      <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:*:flex-1">
        <ActionButton
          type="button"
          variant="outline"
          disabled={isPending}
          onClick={onCancel}
        >
          {t('kit.cancel')}
        </ActionButton>
        <ActionButton
          type="submit"
          disabled={!isPaymentChosen}
          isLoading={isPending}
        >
          {t(isPending ? 'kit.saving' : 'order.confirmPayment')}
        </ActionButton>
      </div>
    </form>
  );
}
