import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { PAGE_SIZE } from '@/shared/config';
import { SkeletonBar } from '@/shared/kit';
import { TableCell, TableRow } from '@/shared/ui/table';

import { AdminsTable } from './admins-table';

export function AdminsSkeleton(): JSX.Element {
  const t = useTranslations<'kit'>('kit');

  return (
    <div
      role="status"
      aria-label={t('loading')}
    >
      <div aria-hidden="true">
        <AdminsTable>
          {Array.from({ length: PAGE_SIZE }, (_, index) => (
            <TableRow
              key={index}
              className="h-16 hover:bg-transparent"
            >
              <TableCell className="py-2.5 pl-4">
                <span className="flex items-center gap-3">
                  <SkeletonBar className="size-10 shrink-0 rounded-full" />
                  <span className="flex flex-col gap-2">
                    <SkeletonBar className="w-36" />
                    <SkeletonBar className="w-44 md:hidden" />
                  </span>
                </span>
              </TableCell>
              <TableCell className="hidden md:table-cell">
                <SkeletonBar className="w-44" />
              </TableCell>
              <TableCell className="hidden md:table-cell">
                <SkeletonBar className="w-28" />
              </TableCell>
              <TableCell>
                <SkeletonBar className="mx-auto w-5" />
              </TableCell>
            </TableRow>
          ))}
        </AdminsTable>
      </div>
    </div>
  );
}
