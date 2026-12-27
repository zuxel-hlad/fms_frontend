import { useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'use-intl';

import { ADMINS_QUERY_KEY } from '@/entities/admin/hooks/use-admins';
import { getRefreshToken, isNotFoundError } from '@/shared/api';
import { showErrorToast, showSuccessToast } from '@/shared/kit';

interface AdminResultState {
  finishWithSuccess: (message: string) => Promise<void>;
  handleRequestError: (error: Error) => Promise<void>;
}

export function useAdminResult(onFinish: () => void): AdminResultState {
  const t = useTranslations();
  const queryClient = useQueryClient();

  const reloadList = (): Promise<void> => queryClient.invalidateQueries({ queryKey: [ADMINS_QUERY_KEY] });

  const finishWithSuccess = async (message: string): Promise<void> => {
    await reloadList();
    showSuccessToast(message);
    onFinish();
  };

  const finishWithMissing = async (): Promise<void> => {
    await reloadList();
    showErrorToast(t('admin.missing'));
    onFinish();
  };

  const handleRequestError = async (error: Error): Promise<void> => {
    const isSessionActive = Boolean(getRefreshToken());

    if (isNotFoundError(error)) {
      await finishWithMissing();
    } else if (isSessionActive) {
      showErrorToast(t('common.unknownError'));
    }
  };

  return { finishWithSuccess, handleRequestError };
}
