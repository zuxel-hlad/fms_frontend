import type { JSX, ReactNode } from 'react';
import { useTranslations } from 'use-intl';

import { ColumnHead, SectionCard } from '@/shared/kit';
import { Table, TableBody, TableHead, TableHeader, TableRow } from '@/shared/ui/table';

interface ClientsTableProps {
  isUpdating?: boolean;
  children: ReactNode;
}

export function ClientsTable({ isUpdating = false, children }: ClientsTableProps): JSX.Element {
  const t = useTranslations();

  return (
    <SectionCard className="overflow-hidden p-0">
      <Table
        aria-label={t('client.list')}
        aria-busy={isUpdating}
        className="transition-opacity aria-busy:opacity-60"
      >
        <TableHeader className="bg-muted">
          <TableRow className="hover:bg-transparent">
            <ColumnHead className="pl-4">{t('client.client')}</ColumnHead>
            <ColumnHead className="hidden md:table-cell">{t('noun.email')}</ColumnHead>
            <ColumnHead className="hidden md:table-cell">{t('noun.phone')}</ColumnHead>
            <ColumnHead className="hidden text-right md:table-cell">{t('client.bonuses')}</ColumnHead>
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
