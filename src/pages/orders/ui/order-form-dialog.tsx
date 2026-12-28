import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { type Order, SAVE_ORDER_MUTATION_KEY } from '@/entities/order';
import { Modal } from '@/shared/kit';
import { useSaving } from '@/shared/lib/use-saving';

import { OrderFormLoader } from './order-form-loader';

interface OrderFormDialogProps {
  order?: Order;
  isOpen: boolean;
  finalFocus: () => HTMLElement | boolean | null;
  onSaved: () => void;
  onClose: () => void;
}

export function OrderFormDialog({ order, isOpen, finalFocus, onSaved, onClose }: OrderFormDialogProps): JSX.Element {
  const t = useTranslations<'order'>('order');
  const { isSaving } = useSaving(SAVE_ORDER_MUTATION_KEY);

  const title = order ? t('editTitle', { id: String(order.id) }) : t('newTitle');

  return (
    <Modal
      title={title}
      isOpen={isOpen}
      isLocked={isSaving}
      finalFocus={finalFocus}
      onClose={onClose}
    >
      <OrderFormLoader
        order={order}
        onSaved={onSaved}
        onCancel={onClose}
      />
    </Modal>
  );
}
