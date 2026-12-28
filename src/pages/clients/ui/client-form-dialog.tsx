import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { type Client, SAVE_CLIENT_MUTATION_KEY } from '@/entities/client';
import { Modal } from '@/shared/kit';
import { useSaving } from '@/shared/lib/use-saving';

import { ClientForm } from './client-form';

interface ClientFormDialogProps {
  client?: Client;
  isOpen: boolean;
  finalFocus: () => HTMLElement | boolean | null;
  onSaved: () => void;
  onClose: () => void;
}

export function ClientFormDialog({ client, isOpen, finalFocus, onSaved, onClose }: ClientFormDialogProps): JSX.Element {
  const t = useTranslations<'client'>('client');
  const { isSaving } = useSaving(SAVE_CLIENT_MUTATION_KEY);

  const title = client ? t('editTitle', { username: client.username }) : t('newTitle');

  return (
    <Modal
      title={title}
      isOpen={isOpen}
      isLocked={isSaving}
      finalFocus={finalFocus}
      onClose={onClose}
    >
      <ClientForm
        client={client}
        onSaved={onSaved}
        onCancel={onClose}
      />
    </Modal>
  );
}
