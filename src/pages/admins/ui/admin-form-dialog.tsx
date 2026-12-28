import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { type Admin, SAVE_ADMIN_MUTATION_KEY } from '@/entities/admin';
import { Modal } from '@/shared/kit';
import { useSaving } from '@/shared/lib/use-saving';

import { AdminForm } from './admin-form';

interface AdminFormDialogProps {
  admin?: Admin;
  isOpen: boolean;
  finalFocus: () => HTMLElement | boolean | null;
  onSaved: () => void;
  onClose: () => void;
}

export function AdminFormDialog({ admin, isOpen, finalFocus, onSaved, onClose }: AdminFormDialogProps): JSX.Element {
  const t = useTranslations<'admin'>('admin');
  const { isSaving } = useSaving(SAVE_ADMIN_MUTATION_KEY);

  const title = admin ? t('editTitle', { ...admin }) : t('newTitle');

  return (
    <Modal
      title={title}
      isOpen={isOpen}
      isLocked={isSaving}
      finalFocus={finalFocus}
      onClose={onClose}
    >
      <AdminForm
        admin={admin}
        onSaved={onSaved}
        onCancel={onClose}
      />
    </Modal>
  );
}
