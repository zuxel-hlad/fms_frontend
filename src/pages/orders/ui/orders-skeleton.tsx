import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { PAGE_SIZE } from '@/shared/config';
import { SkeletonBar } from '@/shared/kit';
import { TableCell, TableRow } from '@/shared/ui/table';

import { OrdersTable } from './orders-table';

export function OrdersSkeleton(): JSX.Element {
  const t = useTranslations<'kit'>('kit');

  return (
    <div
      role="status"
      aria-label={t('loading')}
    >
      <div aria-hidden="true">
        <OrdersTable>
          {Array.from({ length: PAGE_SIZE }, (_, index) => (
            <TableRow
              key={index}
              className="h-14 hover:bg-transparent"
            >
              <TableCell className="py-2.5 pl-4">
                <span className="flex flex-col gap-2">
                  <SkeletonBar className="w-12" />
                  <SkeletonBar className="w-32 md:hidden" />
                  <SkeletonBar className="w-40 md:hidden" />
                </span>
              </TableCell>
              <TableCell className="hidden md:table-cell">
                <SkeletonBar className="w-24" />
              </TableCell>
              <TableCell className="hidden md:table-cell">
                <SkeletonBar className="w-32" />
              </TableCell>
              <TableCell className="hidden 2xl:table-cell">
                <SkeletonBar className="w-28" />
              </TableCell>
              <TableCell className="hidden md:table-cell">
                <SkeletonBar className="w-20" />
              </TableCell>
              <TableCell className="hidden 2xl:table-cell">
                <SkeletonBar className="w-20" />
              </TableCell>
              <TableCell className="hidden md:table-cell">
                <SkeletonBar className="w-20" />
              </TableCell>
              <TableCell>
                <SkeletonBar className="ml-auto w-14" />
              </TableCell>
              <TableCell>
                <SkeletonBar className="mx-auto w-5" />
              </TableCell>
            </TableRow>
          ))}
        </OrdersTable>
      </div>
    </div>
  );
}
