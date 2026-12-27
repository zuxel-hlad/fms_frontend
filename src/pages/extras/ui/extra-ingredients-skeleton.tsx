import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { cn } from '@/shared/lib/utils';
import { TableCell, TableRow } from '@/shared/ui/table';

import { ExtraIngredientsTable } from './extra-ingredients-table';

const ROW_COUNT = 8;

const BAR_CLASS_NAME = 'block h-4 animate-pulse rounded-sm bg-skeleton motion-reduce:animate-none';

export function ExtraIngredientsSkeleton(): JSX.Element {
  const t = useTranslations<'kit'>('kit');

  return (
    <div
      role="status"
      aria-label={t('loading')}
    >
      <div aria-hidden="true">
        <ExtraIngredientsTable>
          {Array.from({ length: ROW_COUNT }, (_, index) => (
            <TableRow
              key={index}
              className="h-13 hover:bg-transparent 2xl:h-12"
            >
              <TableCell className="w-full pl-4">
                <span className={cn(BAR_CLASS_NAME, 'w-40')} />
              </TableCell>
              <TableCell>
                <span className={cn(BAR_CLASS_NAME, 'ml-auto w-8')} />
              </TableCell>
              <TableCell>
                <span className={cn(BAR_CLASS_NAME, 'ml-auto w-12')} />
              </TableCell>
              <TableCell>
                <span className={cn(BAR_CLASS_NAME, 'mx-auto w-5')} />
              </TableCell>
            </TableRow>
          ))}
        </ExtraIngredientsTable>
      </div>
    </div>
  );
}
