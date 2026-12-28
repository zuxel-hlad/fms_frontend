import { CircleAlert, SearchX, UserRound } from 'lucide-react';
import { type JSX, useRef, useState } from 'react';
import { Navigate, useSearchParams } from 'react-router';
import { useTranslations } from 'use-intl';

import { type Client, useClientFilters, useClients } from '@/entities/client';
import { PAGE_SIZE } from '@/shared/config';
import { ActionButton, AddButton, ListMessage, Pagination } from '@/shared/kit';
import { getListState } from '@/shared/lib/list-state';
import { getPage, getPageSearch } from '@/shared/lib/page-param';

import { ClientFilters } from './client-filters';
import { ClientFormDialog } from './client-form-dialog';
import { ClientRow } from './client-row';
import { ClientsSkeleton } from './clients-skeleton';
import { ClientsTable } from './clients-table';

export function ClientsSection(): JSX.Element {
  const t = useTranslations();
  const [searchParams] = useSearchParams();
  const page = getPage(searchParams);
  const { filterParams, isFiltered, resetFilters } = useClientFilters();
  const { pagedClients, isClientsFailed, isPreviousClientsShown, reloadClients } = useClients({
    ...filterParams,
    page,
    pageSize: PAGE_SIZE,
  });
  const [selectedClient, setSelectedClient] = useState<Client | undefined>(undefined);
  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
  const addButtonRef = useRef<HTMLButtonElement>(null);

  const { lastPage, isPageMissing, isListFilled, isNothingFound, isListEmpty, isListLoading } = getListState({
    pagedData: pagedClients,
    page,
    isFiltered,
    isFailed: isClientsFailed,
    isPreviousShown: isPreviousClientsShown,
  });

  const openCreateForm = (): void => {
    setSelectedClient(undefined);
    setIsFormOpen(true);
  };

  const openEditForm = (client: Client): void => {
    setSelectedClient(client);
    setIsFormOpen(true);
  };

  const closeForm = (): void => setIsFormOpen(false);

  const finishSaving = (): void => {
    closeForm();

    if (!selectedClient) {
      resetFilters();
    }
  };

  const showEveryone = (): void => {
    resetFilters();
    addButtonRef.current?.focus();
  };

  const getFocusAfterClose = (): HTMLElement | boolean | null => {
    const isSelectedListed = pagedClients?.content.some(({ id }) => id === selectedClient?.id);

    return isSelectedListed || addButtonRef.current;
  };

  const addButton = (
    <AddButton
      ref={addButtonRef}
      onClick={openCreateForm}
    >
      {t('client.add')}
    </AddButton>
  );

  return (
    <div className="flex flex-col gap-4">
      {!isListEmpty && (
        <div className="flex flex-col gap-4 xl:flex-row xl:items-end">
          <ClientFilters />
          <div className="self-end">{addButton}</div>
        </div>
      )}
      {isPageMissing && (
        <Navigate
          replace
          to={{ search: getPageSearch(searchParams, lastPage) }}
        />
      )}
      {isListLoading && <ClientsSkeleton />}
      {isClientsFailed && (
        <ListMessage
          Icon={CircleAlert}
          title={t('client.loadFailed')}
        >
          <ActionButton onClick={reloadClients}>{t('kit.retry')}</ActionButton>
        </ListMessage>
      )}
      {isNothingFound && (
        <ListMessage
          Icon={SearchX}
          title={t('client.nothingFound')}
          text={t('client.nothingFoundText')}
        >
          <ActionButton onClick={showEveryone}>{t('kit.reset')}</ActionButton>
        </ListMessage>
      )}
      {isListEmpty && (
        <ListMessage
          Icon={UserRound}
          title={t('client.empty')}
        >
          {addButton}
        </ListMessage>
      )}
      {pagedClients && isListFilled && (
        <>
          <ClientsTable isUpdating={isPreviousClientsShown}>
            {pagedClients.content.map((client) => (
              <ClientRow
                key={client.id}
                client={client}
                onEdit={openEditForm}
              />
            ))}
          </ClientsTable>
          <Pagination
            page={page}
            pageSize={PAGE_SIZE}
            totalPages={pagedClients.totalPages}
            totalElements={pagedClients.totalElements}
          />
        </>
      )}
      <ClientFormDialog
        client={selectedClient}
        isOpen={isFormOpen}
        finalFocus={getFocusAfterClose}
        onSaved={finishSaving}
        onClose={closeForm}
      />
    </div>
  );
}
