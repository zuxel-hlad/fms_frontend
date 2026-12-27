import { CircleAlert, Pizza as PizzaIcon, SearchX } from 'lucide-react';
import { type JSX, useRef, useState } from 'react';
import { Navigate, useSearchParams } from 'react-router';
import { useTranslations } from 'use-intl';

import { type Pizza, usePizzaFilters, usePizzas } from '@/entities/pizza';
import { PAGE_SIZE } from '@/shared/config';
import { ActionButton, AddButton, ListMessage, Pagination } from '@/shared/kit';
import { getPage, getPageSearch } from '@/shared/lib/page-param';

import { DeletePizzaDialog } from './delete-pizza-dialog';
import { PizzaFilters } from './pizza-filters';
import { PizzaFormDialog } from './pizza-form-dialog';
import { PizzaRow } from './pizza-row';
import { PizzasSkeleton } from './pizzas-skeleton';
import { PizzasTable } from './pizzas-table';

export function PizzasSection(): JSX.Element {
  const t = useTranslations();
  const [searchParams] = useSearchParams();
  const page = getPage(searchParams);
  const { filterParams, isFiltered, resetFilters } = usePizzaFilters();
  const { pagedPizzas, isPizzasFailed, isPreviousPizzasShown, reloadPizzas } = usePizzas({
    ...filterParams,
    page,
    pageSize: PAGE_SIZE,
  });
  const [selectedPizza, setSelectedPizza] = useState<Pizza | undefined>(undefined);
  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState<boolean>(false);
  const addButtonRef = useRef<HTMLButtonElement>(null);

  const lastPage = Math.max(pagedPizzas?.totalPages ?? 1, 1);
  const isPageMissing = Boolean(pagedPizzas) && !isPreviousPizzasShown && page > lastPage;
  const isListFilled = Boolean(pagedPizzas?.content.length);
  const isNoPizzaLoaded = pagedPizzas?.totalElements === 0 && !isPreviousPizzasShown;
  const isNothingFound = isNoPizzaLoaded && isFiltered;
  const isListEmpty = isNoPizzaLoaded && !isFiltered;
  const isListLoading = !isListFilled && !isNoPizzaLoaded && !isPizzasFailed;

  const openCreateForm = (): void => {
    setSelectedPizza(undefined);
    setIsFormOpen(true);
  };

  const openEditForm = (pizza: Pizza): void => {
    setSelectedPizza(pizza);
    setIsFormOpen(true);
  };

  const openDeleteDialog = (pizza: Pizza): void => {
    setSelectedPizza(pizza);
    setIsDeleteOpen(true);
  };

  const closeForm = (): void => setIsFormOpen(false);

  const finishSaving = (): void => {
    closeForm();

    if (!selectedPizza) {
      resetFilters();
    }
  };

  const showAllPizzas = (): void => {
    resetFilters();
    addButtonRef.current?.focus();
  };

  const getFocusAfterClose = (): HTMLElement | boolean | null => {
    const isSelectedListed = pagedPizzas?.content.some(({ id }) => id === selectedPizza?.id);

    return isSelectedListed || addButtonRef.current;
  };

  const addButton = (
    <AddButton
      ref={addButtonRef}
      onClick={openCreateForm}
    >
      {t('pizza.add')}
    </AddButton>
  );

  return (
    <div className="flex flex-col gap-4">
      {!isListEmpty && (
        <div className="flex flex-col gap-4 xl:flex-row xl:items-end">
          <PizzaFilters />
          <div className="self-end">{addButton}</div>
        </div>
      )}
      {isPageMissing && (
        <Navigate
          replace
          to={{ search: getPageSearch(searchParams, lastPage) }}
        />
      )}
      {isListLoading && <PizzasSkeleton />}
      {isPizzasFailed && (
        <ListMessage
          Icon={CircleAlert}
          title={t('pizza.loadFailed')}
        >
          <ActionButton onClick={reloadPizzas}>{t('kit.retry')}</ActionButton>
        </ListMessage>
      )}
      {isNothingFound && (
        <ListMessage
          Icon={SearchX}
          title={t('pizza.nothingFound')}
          text={t('pizza.nothingFoundText')}
        >
          <ActionButton onClick={showAllPizzas}>{t('kit.reset')}</ActionButton>
        </ListMessage>
      )}
      {isListEmpty && (
        <ListMessage
          Icon={PizzaIcon}
          title={t('pizza.empty')}
          text={t('pizza.emptyText')}
        >
          {addButton}
        </ListMessage>
      )}
      {pagedPizzas && isListFilled && (
        <>
          <PizzasTable isUpdating={isPreviousPizzasShown}>
            {pagedPizzas.content.map((pizza) => (
              <PizzaRow
                key={pizza.id}
                pizza={pizza}
                onEdit={openEditForm}
                onDelete={openDeleteDialog}
              />
            ))}
          </PizzasTable>
          <Pagination
            page={page}
            pageSize={PAGE_SIZE}
            totalPages={pagedPizzas.totalPages}
            totalElements={pagedPizzas.totalElements}
          />
        </>
      )}
      <PizzaFormDialog
        pizza={selectedPizza}
        isOpen={isFormOpen}
        finalFocus={getFocusAfterClose}
        onSaved={finishSaving}
        onClose={closeForm}
      />
      {selectedPizza && (
        <DeletePizzaDialog
          pizza={selectedPizza}
          isOpen={isDeleteOpen}
          finalFocus={getFocusAfterClose}
          onClose={() => setIsDeleteOpen(false)}
        />
      )}
    </div>
  );
}
