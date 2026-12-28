import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { OrderStatus } from '@/entities/order';
import { cn } from '@/shared/lib/utils';

const STATUS_CLASS_NAMES: Record<OrderStatus, string> = {
  [OrderStatus.PENDING]: 'bg-warning-soft text-status-pending-foreground',
  [OrderStatus.PAID]: 'bg-info-soft text-status-paid-foreground',
  [OrderStatus.DONE]: 'bg-success-soft text-status-done-foreground',
  [OrderStatus.CANCELED]: 'bg-status-canceled text-status-canceled-foreground',
};

interface OrderStatusBadgeProps {
  status: OrderStatus;
}

export function OrderStatusBadge({ status }: OrderStatusBadgeProps): JSX.Element {
  const t = useTranslations<'order.statuses'>('order.statuses');

  return (
    <span
      className={cn(
        'inline-flex h-6.5 items-center gap-1.5 rounded-full px-2.5 text-xs font-bold',
        STATUS_CLASS_NAMES[status],
      )}
    >
      <span
        aria-hidden="true"
        className="size-1.75 rounded-full bg-current"
      />
      {t(status)}
    </span>
  );
}
