import type { JSX, ReactNode } from 'react';
import { useTranslations } from 'use-intl';

import { ColumnHead, SectionCard } from '@/shared/kit';
import { Table, TableBody, TableHead, TableHeader, TableRow } from '@/shared/ui/table';

interface AdminsTableProps {
  isUpdating?: boolean;
  children: ReactNode;
}

export function AdminsTable({ isUpdating = false, children }: AdminsTableProps): JSX.Element {
  const t = useTranslations();

  return (
    <SectionCard className="overflow-hidden p-0">
      <Table
        aria-label={t('admin.list')}
        aria-busy={isUpdating}
        className="transition-opacity aria-busy:opacity-60"
      >
        <TableHeader className="bg-muted">
          <TableRow className="hover:bg-transparent">
            <ColumnHead className="pl-4">{t('admin.admin')}</ColumnHead>
            <ColumnHead className="hidden md:table-cell">{t('noun.email')}</ColumnHead>
            <ColumnHead className="hidden md:table-cell">{t('noun.phone')}</ColumnHead>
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
