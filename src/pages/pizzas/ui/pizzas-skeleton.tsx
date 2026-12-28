import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { PAGE_SIZE } from '@/shared/config';
import { SkeletonBar } from '@/shared/kit';
import { TableCell, TableRow } from '@/shared/ui/table';

import { PizzasTable } from './pizzas-table';

export function PizzasSkeleton(): JSX.Element {
  const t = useTranslations<'kit'>('kit');

  return (
    <div
      role="status"
      aria-label={t('loading')}
    >
      <div aria-hidden="true">
        <PizzasTable>
          {Array.from({ length: PAGE_SIZE }, (_, index) => (
            <TableRow
              key={index}
              className="h-18 hover:bg-transparent"
            >
              <TableCell className="w-full py-2.5 pl-4 xl:w-auto">
                <span className="flex items-center gap-3 xl:w-64">
                  <SkeletonBar className="size-13 shrink-0 rounded-xl" />
                  <span className="flex flex-col gap-2">
                    <SkeletonBar className="w-32" />
                    <SkeletonBar className="w-24" />
                  </span>
                </span>
              </TableCell>
              <TableCell className="hidden w-full xl:table-cell">
                <SkeletonBar className="w-64" />
              </TableCell>
              <TableCell className="hidden md:table-cell">
                <SkeletonBar className="ml-auto w-10" />
              </TableCell>
              <TableCell className="hidden md:table-cell">
                <SkeletonBar className="ml-auto w-8" />
              </TableCell>
              <TableCell className="hidden md:table-cell">
                <SkeletonBar className="ml-auto w-12" />
              </TableCell>
              <TableCell>
                <SkeletonBar className="mx-auto w-5" />
              </TableCell>
            </TableRow>
          ))}
        </PizzasTable>
      </div>
    </div>
  );
}
