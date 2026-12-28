import { useMutation } from '@tanstack/react-query';
import { useTranslations } from 'use-intl';

import { deleteAdmin } from '@/entities/admin/api/admin-api';
import { useAdminResult } from '@/entities/admin/hooks/use-admin-result';

interface DeleteAdminState {
  isDeleting: boolean;
  deleteById: (id: number) => void;
}

export function useDeleteAdmin(onFinish: () => void): DeleteAdminState {
  const t = useTranslations<'admin'>('admin');
  const { finishWithSuccess, handleRequestError } = useAdminResult(onFinish);

  const { isPending: isDeleting, mutate: deleteById } = useMutation<void, Error, number>({
    mutationFn: deleteAdmin,
    onSuccess: () => finishWithSuccess(t('deleted')),
    onError: handleRequestError,
  });

  return { isDeleting, deleteById };
}
