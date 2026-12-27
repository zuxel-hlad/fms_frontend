import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { type Admin, useDeleteAdmin } from '@/entities/admin';
import { ConfirmDialog } from '@/shared/kit';

interface DeleteAdminDialogProps {
  admin: Admin;
  isOpen: boolean;
  finalFocus: () => HTMLElement | boolean | null;
  onClose: () => void;
}

export function DeleteAdminDialog({ admin, isOpen, finalFocus, onClose }: DeleteAdminDialogProps): JSX.Element {
  const t = useTranslations();
  const { isDeleting, deleteById } = useDeleteAdmin(onClose);

  return (
    <ConfirmDialog
      title={t('admin.deleteTitle', { ...admin })}
      text={t('admin.deleteText')}
      confirmLabel={t(isDeleting ? 'kit.deleting' : 'kit.delete')}
      isOpen={isOpen}
      isPending={isDeleting}
      finalFocus={finalFocus}
      onConfirm={() => deleteById(admin.id)}
      onClose={onClose}
    />
  );
}
