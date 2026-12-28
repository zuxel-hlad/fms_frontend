import { Pencil } from 'lucide-react';
import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { type Order, OrderStatus } from '@/entities/order';
import { RowMenu, SelectItems } from '@/shared/kit';
import { DropdownMenuItem, DropdownMenuSeparator } from '@/shared/ui/dropdown-menu';

interface OrderMenuProps {
  order: Order;
  isStatusChanging: boolean;
  onEdit: (order: Order) => void;
  onStatusChange: (order: Order, status: OrderStatus) => void;
}

export function OrderMenu({ order, isStatusChanging, onEdit, onStatusChange }: OrderMenuProps): JSX.Element {
  const t = useTranslations();

  const statusOptions = Object.values(OrderStatus).map((status) => ({
    value: status,
    label: t(`order.statuses.${status}`),
  }));

  const selectStatus = (status: OrderStatus): void => {
    if (status !== order.status) {
      onStatusChange(order, status);
    }
  };

  return (
    <RowMenu label={t('order.actions', { id: String(order.id) })}>
      <DropdownMenuItem
        disabled={isStatusChanging}
        onClick={() => onEdit(order)}
      >
        <Pencil />
        {t('kit.edit')}
      </DropdownMenuItem>
      <DropdownMenuSeparator className="h-px!" />
      <SelectItems
        label={t('order.status')}
        value={order.status}
        options={statusOptions}
        isDisabled={isStatusChanging}
        className="contents!"
        onSelect={selectStatus}
      />
    </RowMenu>
  );
}
