import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { type Control, useFieldArray, useForm, type UseFormRegister, useWatch } from 'react-hook-form';
import { useTranslations } from 'use-intl';

import { createOrder, updateOrder } from '@/entities/order/api/order-api';
import { useOrderResult } from '@/entities/order/hooks/use-order-result';
import { isBonusGranted, isBonusRevoked } from '@/entities/order/lib/order-bonuses';
import { isOrderPartMissing, isPhoneRejected } from '@/entities/order/lib/order-rejection';
import { getOrderChanges, getOrderRequest } from '@/entities/order/lib/order-request';
import { getOrderValues, hasRemovedExtras, NEW_ORDER, NEW_PIZZA } from '@/entities/order/lib/order-values';
import { getPaymentTypes } from '@/entities/order/lib/payment-types';
import { orderSchema } from '@/entities/order/model/schema';
import {
  type Order,
  type OrderClient,
  type OrderedPizzaRow,
  type OrderErrorKey,
  OrderStatus,
  type OrderValues,
  type PaymentType,
} from '@/entities/order/model/types';
import { isConflictError } from '@/shared/api';
import { useFieldError } from '@/shared/i18n';
import { showErrorToast } from '@/shared/kit';

export const SAVE_ORDER_MUTATION_KEY = 'saveOrder';

const PHONE_ERROR: OrderErrorKey = 'form.phoneInvalid';

interface OrderFormOptions {
  order?: Order;
  menuExtrasIds: number[];
  onFinish: () => void;
}

interface OrderFormState {
  control: Control<OrderValues>;
  register: UseFormRegister<OrderValues>;
  errors: Partial<Record<'username' | 'primaryPhone', string>>;
  pizzaRows: OrderedPizzaRow[];
  paymentTypes: PaymentType[];
  isExtraRemoved: boolean;
  isPaymentBonusGranted: boolean;
  isPaymentBonusRevoked: boolean;
  isPizzasLocked: boolean;
  isUnchanged: boolean;
  isSaving: boolean;
  setClient: (client: OrderClient | null) => void;
  addPizza: () => void;
  removePizza: (index: number) => void;
  onSubmit: () => Promise<void>;
}

export function useOrderForm({ order, menuExtrasIds, onFinish }: OrderFormOptions): OrderFormState {
  const t = useTranslations();
  const { getFieldError } = useFieldError();
  const { finishWithSuccess, finishWithError, handleRequestError } = useOrderResult(onFinish);
  const [initialValues] = useState<OrderValues>(() => (order ? getOrderValues(order, menuExtrasIds) : NEW_ORDER));
  const { control, register, handleSubmit, formState, setError, setValue, clearErrors } = useForm<OrderValues>({
    resolver: zodResolver(orderSchema),
    defaultValues: initialValues,
  });
  const paymentType = useWatch<OrderValues, 'paymentType'>({ control, name: 'paymentType' });
  const { fields, append, remove: removePizza } = useFieldArray<OrderValues, 'pizzas'>({ control, name: 'pizzas' });

  const handleSaveError = async (error: Error): Promise<void> => {
    if (isPhoneRejected(error)) {
      setError('primaryPhone', { message: PHONE_ERROR }, { shouldFocus: true });
    } else if (isOrderPartMissing(error)) {
      showErrorToast(t('order.partMissing'));
    } else if (isConflictError(error)) {
      await finishWithError(t('order.changedMeanwhile'));
    } else {
      await handleRequestError(error);
    }
  };

  const saveChanges = async (openedOrder: Order, values: OrderValues): Promise<Order> => {
    const changes = getOrderChanges(initialValues, values, openedOrder.updatedAt);

    return changes ? updateOrder(openedOrder.id, changes) : openedOrder;
  };

  const saveOrder = (values: OrderValues): Promise<Order> =>
    order ? saveChanges(order, values) : createOrder(getOrderRequest(values));

  const { isPending: isSaving, mutate } = useMutation<Order, Error, OrderValues>({
    mutationKey: [SAVE_ORDER_MUTATION_KEY],
    mutationFn: saveOrder,
    onSuccess: () => finishWithSuccess(t(order ? 'common.changesSaved' : 'order.created')),
    onError: handleSaveError,
  });

  const errors: OrderFormState['errors'] = {
    username: getFieldError(formState.errors.username?.message),
    primaryPhone: getFieldError(formState.errors.primaryPhone?.message),
  };

  const pizzaRows = fields.map(({ id: key }, index) => ({
    key,
    pizzaError: getFieldError(formState.errors.pizzas?.[index]?.pizzaId?.message),
    countError: getFieldError(formState.errors.pizzas?.[index]?.count?.message),
  }));

  const paymentTypes = getPaymentTypes(order);
  const isPizzasLocked = order !== undefined && order.status !== OrderStatus.PENDING;
  const isExtraRemoved = Boolean(order && hasRemovedExtras(order, menuExtrasIds));
  const paymentChange = order && { order, status: order.status, paymentType };
  const isPaymentBonusGranted = Boolean(paymentChange && isBonusGranted(paymentChange));
  const isPaymentBonusRevoked = Boolean(paymentChange && isBonusRevoked(paymentChange));
  const isUnchanged = !formState.isDirty;

  const setClient = (client: OrderClient | null): void => {
    setValue('userId', client?.id);

    if (client) {
      setValue('username', client.username);
      setValue('primaryPhone', client.phone);
      clearErrors(['username', 'primaryPhone']);
    }
  };

  const addPizza = (): void => append(NEW_PIZZA, { shouldFocus: false });

  const onSubmit = handleSubmit((values) => mutate(values));

  return {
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
  };
}
