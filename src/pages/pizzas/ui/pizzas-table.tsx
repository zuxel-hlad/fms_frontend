import type { JSX, ReactNode } from 'react';
import { useTranslations } from 'use-intl';

import { ColumnHead, SectionCard } from '@/shared/kit';
import { Table, TableBody, TableHead, TableHeader, TableRow } from '@/shared/ui/table';

const NUMBER_HEAD_CLASS_NAME = 'hidden text-right md:table-cell';

interface PizzasTableProps {
  isUpdating?: boolean;
  children: ReactNode;
}

export function PizzasTable({ isUpdating = false, children }: PizzasTableProps): JSX.Element {
  const t = useTranslations();

  return (
    <SectionCard className="overflow-hidden p-0">
      <Table
        aria-label={t('pizza.list')}
        aria-busy={isUpdating}
        className="transition-opacity aria-busy:opacity-60"
      >
        <TableHeader className="bg-muted">
          <TableRow className="hover:bg-transparent">
            <ColumnHead className="pl-4">{t('pizza.name')}</ColumnHead>
            <ColumnHead className="hidden xl:table-cell">{t('pizza.composition')}</ColumnHead>
            <ColumnHead className={NUMBER_HEAD_CLASS_NAME}>{t('pizza.calories')}</ColumnHead>
            <ColumnHead className={NUMBER_HEAD_CLASS_NAME}>{t('pizza.likes')}</ColumnHead>
            <ColumnHead className={NUMBER_HEAD_CLASS_NAME}>{t('pizza.price')}</ColumnHead>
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
