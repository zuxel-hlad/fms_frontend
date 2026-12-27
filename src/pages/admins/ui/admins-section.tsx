import { CircleAlert, SearchX } from 'lucide-react';
import { type JSX, useRef, useState } from 'react';
import { Navigate, useSearchParams } from 'react-router';
import { useTranslations } from 'use-intl';

import { type Admin, useAdminFilters, useAdmins } from '@/entities/admin';
import { useAuthUser } from '@/entities/user';
import { PAGE_SIZE } from '@/shared/config';
import { ActionButton, AddButton, ListMessage, Pagination } from '@/shared/kit';
import { getPage, getPageSearch } from '@/shared/lib/page-param';

import { AdminFilters } from './admin-filters';
import { AdminFormDialog } from './admin-form-dialog';
import { AdminRow } from './admin-row';
import { AdminsSkeleton } from './admins-skeleton';
import { AdminsTable } from './admins-table';
import { DeleteAdminDialog } from './delete-admin-dialog';

export function AdminsSection(): JSX.Element {
  const t = useTranslations();
  const [searchParams] = useSearchParams();
  const page = getPage(searchParams);
  const { filterParams, resetFilters } = useAdminFilters();
  const { user } = useAuthUser();
  const { pagedAdmins, isAdminsFailed, isPreviousAdminsShown, reloadAdmins } = useAdmins({
    ...filterParams,
    page,
    pageSize: PAGE_SIZE,
  });
  const [selectedAdmin, setSelectedAdmin] = useState<Admin | undefined>(undefined);
  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState<boolean>(false);
  const addButtonRef = useRef<HTMLButtonElement>(null);

  const lastPage = Math.max(pagedAdmins?.totalPages ?? 1, 1);
  const isPageMissing = Boolean(pagedAdmins) && !isPreviousAdminsShown && page > lastPage;
  const isListFilled = Boolean(pagedAdmins?.content.length);
  const isNobodyFound = pagedAdmins?.totalElements === 0 && !isPreviousAdminsShown;
  const isListLoading = !isListFilled && !isNobodyFound && !isAdminsFailed;

  const openCreateForm = (): void => {
    setSelectedAdmin(undefined);
    setIsFormOpen(true);
  };

  const openEditForm = (admin: Admin): void => {
    setSelectedAdmin(admin);
    setIsFormOpen(true);
  };

  const openDeleteDialog = (admin: Admin): void => {
    setSelectedAdmin(admin);
    setIsDeleteOpen(true);
  };

  const closeForm = (): void => setIsFormOpen(false);

  const finishSaving = (): void => {
    closeForm();

    if (!selectedAdmin) {
      resetFilters();
    }
  };

  const showEveryone = (): void => {
    resetFilters();
    addButtonRef.current?.focus();
  };

  const getFocusAfterClose = (): HTMLElement | boolean | null => {
    const isSelectedListed = pagedAdmins?.content.some(({ id }) => id === selectedAdmin?.id);

    return isSelectedListed || addButtonRef.current;
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end">
        <AdminFilters />
        <AddButton
          ref={addButtonRef}
          className="self-end"
          onClick={openCreateForm}
        >
          {t('admin.add')}
        </AddButton>
      </div>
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
      {isNobodyFound && (
        <ListMessage
          Icon={SearchX}
          title={t('admin.nothingFound')}
          text={t('admin.nothingFoundText')}
        >
          <ActionButton onClick={showEveryone}>{t('kit.reset')}</ActionButton>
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
                onEdit={openEditForm}
                onDelete={openDeleteDialog}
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
      <AdminFormDialog
        admin={selectedAdmin}
        isOpen={isFormOpen}
        finalFocus={getFocusAfterClose}
        onSaved={finishSaving}
        onClose={closeForm}
      />
      {selectedAdmin && (
        <DeleteAdminDialog
          admin={selectedAdmin}
          isOpen={isDeleteOpen}
          finalFocus={getFocusAfterClose}
          onClose={() => setIsDeleteOpen(false)}
        />
      )}
    </div>
  );
}
