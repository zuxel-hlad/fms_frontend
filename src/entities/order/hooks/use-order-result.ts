import { useTranslations } from 'use-intl';

import { ORDERS_QUERY_KEY } from '@/entities/order/hooks/use-orders';
import { type FormResultState, useRequestResult } from '@/shared/lib/use-request-result';

export function useOrderResult(onFinish?: () => void): FormResultState {
  const t = useTranslations<'order'>('order');
  const { finishWithSuccess, finishWithError, handleRequestError } = useRequestResult(
    ORDERS_QUERY_KEY,
    t('missing'),
    onFinish,
  );

  return { finishWithSuccess, finishWithError, handleRequestError };
}
