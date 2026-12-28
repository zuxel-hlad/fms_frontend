import { TriangleAlert } from 'lucide-react';
import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { ORDER_BONUSES, type OrderStatusChange } from '@/entities/order';
import { ConfirmDialog } from '@/shared/kit';

interface OrderBonusDialogProps {
  change: OrderStatusChange;
  isOpen: boolean;
  isPending: boolean;
  finalFocus: () => HTMLElement | boolean | null;
  onConfirm: (change: OrderStatusChange) => void;
  onClose: () => void;
}

export function OrderBonusDialog({
  change,
  isOpen,
  isPending,
  finalFocus,
  onConfirm,
  onClose,
}: OrderBonusDialogProps): JSX.Element {
  const t = useTranslations();
  const { order, status } = change;

  return (
    <ConfirmDialog
      Icon={TriangleAlert}
      title={t('order.bonusesRevokedTitle', { id: String(order.id), status: t(`order.statuses.${status}`) })}
      text={t('order.bonusesRevokedText', { count: ORDER_BONUSES })}
      confirmLabel={t(isPending ? 'kit.saving' : 'order.changeStatus')}
      isOpen={isOpen}
      isPending={isPending}
      finalFocus={finalFocus}
      onConfirm={() => onConfirm(change)}
      onClose={onClose}
    />
  );
}
