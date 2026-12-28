import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { SkeletonBar } from '@/shared/kit';
import { TableCell, TableRow } from '@/shared/ui/table';

import { ExtraIngredientsTable } from './extra-ingredients-table';

const ROW_COUNT = 8;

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
                <SkeletonBar className="w-40" />
              </TableCell>
              <TableCell>
                <SkeletonBar className="ml-auto w-8" />
              </TableCell>
              <TableCell>
                <SkeletonBar className="ml-auto w-12" />
              </TableCell>
              <TableCell>
                <SkeletonBar className="mx-auto w-5" />
              </TableCell>
            </TableRow>
          ))}
        </ExtraIngredientsTable>
      </div>
    </div>
  );
}
