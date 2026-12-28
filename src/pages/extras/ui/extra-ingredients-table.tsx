import type { JSX, ReactNode } from 'react';
import { useTranslations } from 'use-intl';

import { ColumnHead, SectionCard } from '@/shared/kit';
import { Table, TableBody, TableHead, TableHeader, TableRow } from '@/shared/ui/table';

interface ExtraIngredientsTableProps {
  children: ReactNode;
}

export function ExtraIngredientsTable({ children }: ExtraIngredientsTableProps): JSX.Element {
  const t = useTranslations();

  return (
    <SectionCard className="overflow-hidden p-0">
      <Table aria-label={t('extraIngredient.list')}>
        <TableHeader className="bg-muted">
          <TableRow className="hover:bg-transparent">
            <ColumnHead className="pl-4">{t('extraIngredient.name')}</ColumnHead>
            <ColumnHead className="text-right">{t('extraIngredient.calories')}</ColumnHead>
            <ColumnHead className="text-right">{t('extraIngredient.price')}</ColumnHead>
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
