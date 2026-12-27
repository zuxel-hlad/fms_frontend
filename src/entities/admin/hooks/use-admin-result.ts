import { useTranslations } from 'use-intl';

import { ADMINS_QUERY_KEY } from '@/entities/admin/hooks/use-admins';
import { type RequestResultState, useRequestResult } from '@/shared/lib/use-request-result';

export function useAdminResult(onFinish: () => void): RequestResultState {
  const t = useTranslations<'admin'>('admin');
  const { finishWithSuccess, handleRequestError } = useRequestResult(ADMINS_QUERY_KEY, t('missing'), onFinish);

  return { finishWithSuccess, handleRequestError };
}
