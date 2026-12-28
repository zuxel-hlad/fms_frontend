import { useForm, type UseFormRegister, useWatch } from 'react-hook-form';

import { isBonusEarned } from '@/entities/order/lib/order-bonuses';
import { getReceivedPaymentTypes } from '@/entities/order/lib/payment-types';
import type { Order, OrderPaymentValues, PaymentType } from '@/entities/order/model/types';

interface OrderPaymentFormState {
  register: UseFormRegister<OrderPaymentValues>;
  paymentTypes: PaymentType[];
  isPaymentChosen: boolean;
  isBonusExpected: boolean;
  onSubmit: () => Promise<void>;
}

export function useOrderPaymentForm(
  order: Order,
  onConfirm: (paymentType: PaymentType) => void,
): OrderPaymentFormState {
  const { control, register, handleSubmit } = useForm<OrderPaymentValues>({
    defaultValues: { paymentType: order.paymentType },
  });
  const paymentType = useWatch<OrderPaymentValues, 'paymentType'>({ control, name: 'paymentType' });

  const paymentTypes = getReceivedPaymentTypes(order);
  const isPaymentChosen = paymentTypes.includes(paymentType);
  const isBonusExpected = isBonusEarned(order, paymentType);

  const onSubmit = handleSubmit((values) => onConfirm(values.paymentType));

  return { register, paymentTypes, isPaymentChosen, isBonusExpected, onSubmit };
}
