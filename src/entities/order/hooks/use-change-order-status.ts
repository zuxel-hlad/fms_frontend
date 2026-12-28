import { useMutation } from '@tanstack/react-query';
import { useTranslations } from 'use-intl';

import { updateOrder } from '@/entities/order/api/order-api';
import { useOrderResult } from '@/entities/order/hooks/use-order-result';
import { isBonusesLacking } from '@/entities/order/lib/order-rejection';
import type { Order, OrderStatusChange } from '@/entities/order/model/types';
import { isConflictError } from '@/shared/api';
import { showErrorToast } from '@/shared/kit';

interface ChangeOrderStatusState {
  changeStatus: (change: OrderStatusChange) => void;
  isStatusChanging: boolean;
}

export function useChangeOrderStatus(onFinish: () => void): ChangeOrderStatusState {
  const t = useTranslations<'order'>('order');
  const { finishWithSuccess, finishWithError, handleRequestError } = useOrderResult(onFinish);

  const handleChangeError = async (error: Error): Promise<void> => {
    if (isBonusesLacking(error)) {
      showErrorToast(t('bonusesLacking'));
    } else if (isConflictError(error)) {
      await finishWithError(t('changedMeanwhile'));
    } else {
      await handleRequestError(error);
    }
  };

  const { mutate: changeStatus, isPending: isStatusChanging } = useMutation<Order, Error, OrderStatusChange>({
    mutationFn: ({ order, status, paymentType }) =>
      updateOrder(order.id, { status, paymentType, expectedUpdatedAt: order.updatedAt }),
    onSuccess: () => finishWithSuccess(t('statusChanged')),
    onError: handleChangeError,
  });

  return { changeStatus, isStatusChanging };
}
