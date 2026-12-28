import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { type Client, SAVE_CLIENT_MUTATION_KEY } from '@/entities/client';
import { Modal } from '@/shared/kit';
import { useSaving } from '@/shared/lib/use-saving';

import { ClientForm } from './client-form';

interface ClientFormDialogProps {
  client: Client;
  isOpen: boolean;
  finalFocus: () => HTMLElement | boolean | null;
  onClose: () => void;
}

export function ClientFormDialog({ client, isOpen, finalFocus, onClose }: ClientFormDialogProps): JSX.Element {
  const t = useTranslations<'client'>('client');
  const { isSaving } = useSaving(SAVE_CLIENT_MUTATION_KEY);

  return (
    <Modal
      title={t('editTitle', { username: client.username })}
      isOpen={isOpen}
      isLocked={isSaving}
      finalFocus={finalFocus}
      onClose={onClose}
    >
      <ClientForm
        client={client}
        onClose={onClose}
      />
    </Modal>
  );
}
