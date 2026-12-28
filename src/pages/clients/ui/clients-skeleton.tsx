import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { PAGE_SIZE } from '@/shared/config';
import { SkeletonBar } from '@/shared/kit';
import { TableCell, TableRow } from '@/shared/ui/table';

import { ClientsTable } from './clients-table';

export function ClientsSkeleton(): JSX.Element {
  const t = useTranslations<'kit'>('kit');

  return (
    <div
      role="status"
      aria-label={t('loading')}
    >
      <div aria-hidden="true">
        <ClientsTable>
          {Array.from({ length: PAGE_SIZE }, (_, index) => (
            <TableRow
              key={index}
              className="h-16 hover:bg-transparent"
            >
              <TableCell className="py-2.5 pl-4">
                <span className="flex flex-col gap-2">
                  <SkeletonBar className="w-32" />
                  <SkeletonBar className="w-44 md:hidden" />
                </span>
              </TableCell>
              <TableCell className="hidden md:table-cell">
                <SkeletonBar className="w-44" />
              </TableCell>
              <TableCell className="hidden md:table-cell">
                <SkeletonBar className="w-28" />
              </TableCell>
              <TableCell className="hidden md:table-cell">
                <SkeletonBar className="ml-auto w-10" />
              </TableCell>
              <TableCell>
                <SkeletonBar className="mx-auto w-5" />
              </TableCell>
            </TableRow>
          ))}
        </ClientsTable>
      </div>
    </div>
  );
}
