import { CircleAlert } from 'lucide-react';
import type { JSX } from 'react';
import { Navigate, useSearchParams } from 'react-router';
import { useTranslations } from 'use-intl';

import { useAdmins } from '@/entities/admin';
import { useAuthUser } from '@/entities/user';
import { PAGE_SIZE } from '@/shared/config';
import { ActionButton, ListMessage, Pagination } from '@/shared/kit';
import { getPage, getPageSearch } from '@/shared/lib/page-param';

import { AdminRow } from './admin-row';
import { AdminsSkeleton } from './admins-skeleton';
import { AdminsTable } from './admins-table';

export function AdminsSection(): JSX.Element {
  const t = useTranslations();
  const [searchParams] = useSearchParams();
  const page = getPage(searchParams);
  const { user } = useAuthUser();
  const { pagedAdmins, isAdminsFailed, isPreviousAdminsShown, reloadAdmins } = useAdmins({
    page,
    pageSize: PAGE_SIZE,
  });

  const lastPage = Math.max(pagedAdmins?.totalPages ?? 1, 1);
  const isPageMissing = Boolean(pagedAdmins) && !isPreviousAdminsShown && page > lastPage;
  const isListFilled = Boolean(pagedAdmins?.content.length);
  const isListLoading = !isListFilled && !isAdminsFailed;

  return (
    <div className="flex flex-col gap-4">
      {isPageMissing && (
        <Navigate
          replace
          to={{ search: getPageSearch(searchParams, lastPage) }}
        />
      )}
      {isListLoading && <AdminsSkeleton />}
      {isAdminsFailed && (
        <ListMessage
          Icon={CircleAlert}
          title={t('admin.loadFailed')}
        >
          <ActionButton onClick={reloadAdmins}>{t('kit.retry')}</ActionButton>
        </ListMessage>
      )}
      {pagedAdmins && isListFilled && (
        <>
          <AdminsTable isUpdating={isPreviousAdminsShown}>
            {pagedAdmins.content.map((admin) => (
              <AdminRow
                key={admin.id}
                admin={admin}
                isCurrentUser={admin.id === user?.id}
              />
            ))}
          </AdminsTable>
          <Pagination
            page={page}
            pageSize={PAGE_SIZE}
            totalPages={pagedAdmins.totalPages}
            totalElements={pagedAdmins.totalElements}
          />
        </>
      )}
    </div>
  );
}
