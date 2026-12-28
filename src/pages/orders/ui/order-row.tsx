import type { JSX } from 'react';
import { useFormatter, useTranslations } from 'use-intl';

import type { Order, OrderStatus } from '@/entities/order';
import { TableCell, TableRow } from '@/shared/ui/table';

import { OrderMenu } from './order-menu';
import { OrderStatusBadge } from './order-status-badge';

interface OrderRowProps {
  order: Order;
  isStatusChanging: boolean;
  onEdit: (order: Order) => void;
  onStatusChange: (order: Order, status: OrderStatus) => void;
}

export function OrderRow({ order, isStatusChanging, onEdit, onStatusChange }: OrderRowProps): JSX.Element {
  const t = useTranslations<'order'>('order');
  const format = useFormatter();
  const { id, createdAt, username, primaryPhone, pizzas, paymentType, status, price } = order;

  const payment = t(`payments.${paymentType}`);
  const count = pizzas.reduce((total, pizza) => total + pizza.count, 0);

  const date = (
    <time
      dateTime={createdAt}
      className="tabular-nums"
    >
      {format.dateTime(new Date(createdAt), {
        day: '2-digit',
        month: '2-digit',
        year: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      })}
    </time>
  );

  const phoneLink = (
    <a
      href={`tel:${primaryPhone}`}
      className="text-subtle-foreground tabular-nums hover:text-foreground hover:underline"
    >
      {primaryPhone}
    </a>
  );

  return (
    <TableRow className="h-14 hover:bg-row-hover has-aria-expanded:bg-accent">
      <TableCell className="py-2.5 pl-4 align-top wrap-anywhere whitespace-normal md:align-middle">
        <b className="font-bold tabular-nums">{id}</b>
        <div className="mt-1 flex flex-col items-start gap-0.5 text-[13px] text-subtle-foreground md:hidden">
          <span className="text-sm font-semibold text-foreground">{username}</span>
          {phoneLink}
          <span>
            {date} · {payment}
          </span>
        </div>
      </TableCell>
      <TableCell className="hidden text-subtle-foreground md:table-cell">
        {date}
        <span className="block text-[13px] 2xl:hidden">{payment}</span>
      </TableCell>
      <TableCell className="hidden wrap-anywhere whitespace-normal md:table-cell">
        <span className="font-semibold">{username}</span>
        <span className="block text-[13px] 2xl:hidden">{phoneLink}</span>
      </TableCell>
      <TableCell className="hidden 2xl:table-cell">{phoneLink}</TableCell>
      <TableCell className="hidden text-subtle-foreground md:table-cell">
        {t('itemsSummary', { positions: pizzas.length, count })}
      </TableCell>
      <TableCell className="hidden 2xl:table-cell">{payment}</TableCell>
      <TableCell className="hidden md:table-cell">
        <OrderStatusBadge status={status} />
      </TableCell>
      <TableCell className="py-2.5 text-right align-top md:align-middle">
        <b className="font-bold tabular-nums">{format.number(price)} ₴</b>
        <div className="mt-1.5 md:hidden">
          <OrderStatusBadge status={status} />
        </div>
      </TableCell>
      <TableCell className="text-right">
        <OrderMenu
          order={order}
          isStatusChanging={isStatusChanging}
          onEdit={onEdit}
          onStatusChange={onStatusChange}
        />
      </TableCell>
    </TableRow>
  );
}
