import { useTranslations } from 'use-intl';

import { PIZZAS_QUERY_KEY } from '@/entities/pizza/hooks/use-pizzas';
import { type RequestResultState, useRequestResult } from '@/shared/lib/use-request-result';

export function usePizzaResult(onFinish: () => void): RequestResultState {
  const t = useTranslations<'pizza'>('pizza');
  const { finishWithSuccess, handleRequestError } = useRequestResult(PIZZAS_QUERY_KEY, t('missing'), onFinish);

  return { finishWithSuccess, handleRequestError };
}
