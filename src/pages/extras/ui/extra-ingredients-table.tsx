import type { JSX, ReactNode } from 'react';
import { useTranslations } from 'use-intl';

import { SectionCard } from '@/shared/kit';
import { cn } from '@/shared/lib/utils';
import { Table, TableBody, TableHead, TableHeader, TableRow } from '@/shared/ui/table';

const HEAD_CLASS_NAME = 'text-xs font-bold tracking-wider text-subtle-foreground uppercase';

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
            <TableHead className={cn(HEAD_CLASS_NAME, 'pl-4')}>{t('extraIngredient.name')}</TableHead>
            <TableHead className={cn(HEAD_CLASS_NAME, 'text-right')}>{t('extraIngredient.calories')}</TableHead>
            <TableHead className={cn(HEAD_CLASS_NAME, 'text-right')}>{t('extraIngredient.price')}</TableHead>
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
