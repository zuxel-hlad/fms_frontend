import type { JSX, ReactNode } from 'react';
import { useTranslations } from 'use-intl';

import { ColumnHead, SectionCard } from '@/shared/kit';
import { Table, TableBody, TableHead, TableHeader, TableRow } from '@/shared/ui/table';

interface OrdersTableProps {
  isUpdating?: boolean;
  children: ReactNode;
}

export function OrdersTable({ isUpdating = false, children }: OrdersTableProps): JSX.Element {
  const t = useTranslations();

  return (
    <SectionCard className="overflow-hidden p-0">
      <Table
        aria-label={t('order.list')}
        aria-busy={isUpdating}
        className="transition-opacity aria-busy:opacity-60"
      >
        <TableHeader className="bg-muted">
          <TableRow className="hover:bg-transparent">
            <ColumnHead className="pl-4">{t('order.id')}</ColumnHead>
            <ColumnHead className="hidden md:table-cell">{t('order.date')}</ColumnHead>
            <ColumnHead className="hidden md:table-cell">{t('order.client')}</ColumnHead>
            <ColumnHead className="hidden 2xl:table-cell">{t('noun.phone')}</ColumnHead>
            <ColumnHead className="hidden md:table-cell">{t('order.items')}</ColumnHead>
            <ColumnHead className="hidden 2xl:table-cell">{t('order.payment')}</ColumnHead>
            <ColumnHead className="hidden md:table-cell">{t('order.status')}</ColumnHead>
            <ColumnHead className="text-right">{t('order.sum')}</ColumnHead>
            <TableHead>
              <span className="sr-only">{t('kit.actions')}</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>{children}</TableBody>
      </Table>
    </SectionCard>
  );
}
