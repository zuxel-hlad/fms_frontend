import { useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'use-intl';

import { getRefreshToken, isNotFoundError } from '@/shared/api';
import { showErrorToast, showSuccessToast } from '@/shared/kit';

export interface RequestResultState {
  finishWithSuccess: (message: string) => Promise<void>;
  handleRequestError: (error: Error) => Promise<void>;
}

export interface FormResultState extends RequestResultState {
  finishWithError: (message: string) => Promise<void>;
}

export function useRequestResult(listQueryKey: string, missingMessage: string, onFinish?: () => void): FormResultState {
  const t = useTranslations<'common'>('common');
  const queryClient = useQueryClient();

  const reloadList = (): Promise<void> => queryClient.invalidateQueries({ queryKey: [listQueryKey] });

  const finishWithSuccess = async (message: string): Promise<void> => {
    await reloadList();
    showSuccessToast(message);
    onFinish?.();
  };

  const finishWithError = async (message: string): Promise<void> => {
    await reloadList();
    showErrorToast(message);
    onFinish?.();
  };

  const handleRequestError = async (error: Error): Promise<void> => {
    const isSessionActive = Boolean(getRefreshToken());

    if (isNotFoundError(error)) {
      await finishWithError(missingMessage);
    } else if (isSessionActive) {
      showErrorToast(t('unknownError'));
    }
  };

  return { finishWithSuccess, finishWithError, handleRequestError };
}
