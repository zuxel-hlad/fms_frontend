import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import type { OrderStatusChange } from '@/entities/order';
import { Modal } from '@/shared/kit';

import { OrderPaymentForm } from './order-payment-form';

interface OrderPaymentDialogProps {
  change: OrderStatusChange;
  isOpen: boolean;
  isPending: boolean;
  finalFocus: () => HTMLElement | boolean | null;
  onConfirm: (change: OrderStatusChange) => void;
  onClose: () => void;
}

export function OrderPaymentDialog({
  change,
  isOpen,
  isPending,
  finalFocus,
  onConfirm,
  onClose,
}: OrderPaymentDialogProps): JSX.Element {
  const t = useTranslations<'order'>('order');

  return (
    <Modal
      title={t('paymentTitle', { id: String(change.order.id) })}
      isOpen={isOpen}
      isLocked={isPending}
      finalFocus={finalFocus}
      onClose={onClose}
    >
      <OrderPaymentForm
        change={change}
        isPending={isPending}
        onConfirm={onConfirm}
        onCancel={onClose}
      />
    </Modal>
  );
}
