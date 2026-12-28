import { CircleAlert, Package, SearchX } from 'lucide-react';
import { type JSX, useEffect, useEffectEvent, useRef, useState } from 'react';
import { Navigate, useSearchParams } from 'react-router';
import { useTranslations } from 'use-intl';

import {
  isBonusRevoked,
  isPaymentConfirmed,
  type Order,
  type OrderStatus,
  type OrderStatusChange,
  useChangeOrderStatus,
  useOrderFilters,
  useOrders,
} from '@/entities/order';
import { PAGE_SIZE } from '@/shared/config';
import { ActionButton, AddButton, ListMessage, Pagination } from '@/shared/kit';
import { getListState } from '@/shared/lib/list-state';
import { getPage, getPageSearch } from '@/shared/lib/page-param';

import { OrderBonusDialog } from './order-bonus-dialog';
import { OrderFilters } from './order-filters';
import { OrderFormDialog } from './order-form-dialog';
import { OrderPaymentDialog } from './order-payment-dialog';
import { OrderRow } from './order-row';
import { OrdersSkeleton } from './orders-skeleton';
import { OrdersTable } from './orders-table';

export function OrdersSection(): JSX.Element {
  const t = useTranslations();
  const [searchParams] = useSearchParams();
  const page = getPage(searchParams);
  const { filterParams, isFiltered, resetFilters } = useOrderFilters();
  const { pagedOrders, isOrdersFailed, isPreviousOrdersShown, reloadOrders } = useOrders({
    ...filterParams,
    page,
    pageSize: PAGE_SIZE,
  });
  const [editedOrder, setEditedOrder] = useState<Order | undefined>(undefined);
  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
  const [statusChange, setStatusChange] = useState<OrderStatusChange | undefined>(undefined);
  const [isStatusDialogOpen, setIsStatusDialogOpen] = useState<boolean>(false);
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const changedOrderIdRef = useRef<number | undefined>(undefined);

  const { lastPage, isPageMissing, isListFilled, isNothingFound, isListEmpty, isListLoading } = getListState({
    pagedData: pagedOrders,
    page,
    isFiltered,
    isFailed: isOrdersFailed,
    isPreviousShown: isPreviousOrdersShown,
  });

  const closeStatusDialog = (): void => setIsStatusDialogOpen(false);

  const { changeStatus, isStatusChanging } = useChangeOrderStatus(closeStatusDialog);

  const sendStatusChange = (change: OrderStatusChange): void => {
    changedOrderIdRef.current = change.order.id;
    changeStatus(change);
  };

  const selectStatus = (order: Order, status: OrderStatus): void => {
    const change = { order, status };
    setStatusChange(change);

    if (isPaymentConfirmed(change) || isBonusRevoked(change)) {
      setIsStatusDialogOpen(true);
    } else {
      sendStatusChange(change);
    }
  };

  const restoreFocus = useEffectEvent((): void => {
    const changedOrderId = changedOrderIdRef.current;
    const isChangedOrderListed = pagedOrders?.content.some(({ id }) => id === changedOrderId);
    changedOrderIdRef.current = undefined;

    if (changedOrderId && !isChangedOrderListed && document.activeElement === document.body) {
      addButtonRef.current?.focus();
    }
  });

  useEffect(() => restoreFocus(), [pagedOrders]);

  const openCreateForm = (): void => {
    setEditedOrder(undefined);
    setIsFormOpen(true);
  };

  const openEditForm = (order: Order): void => {
    setEditedOrder(order);
    setIsFormOpen(true);
  };

  const closeForm = (): void => setIsFormOpen(false);

  const finishSaving = (): void => {
    closeForm();

    if (!editedOrder) {
      resetFilters();
    }
  };

  const showAllOrders = (): void => {
    resetFilters();
    addButtonRef.current?.focus();
  };

  const getFocusAfterClose = (closedOrder?: Order): HTMLElement | boolean | null => {
    const isClosedListed = pagedOrders?.content.some(({ id }) => id === closedOrder?.id);

    return isClosedListed || addButtonRef.current;
  };

  const addButton = (
    <AddButton
      ref={addButtonRef}
      onClick={openCreateForm}
    >
      {t('order.add')}
    </AddButton>
  );

  return (
    <div className="flex flex-col gap-4">
      {!isListEmpty && (
        <div className="flex flex-col gap-4 xl:flex-row xl:items-end">
          <OrderFilters />
          <div className="self-end">{addButton}</div>
        </div>
      )}
      {isPageMissing && (
        <Navigate
          replace
          to={{ search: getPageSearch(searchParams, lastPage) }}
        />
      )}
      {isListLoading && <OrdersSkeleton />}
      {isOrdersFailed && (
        <ListMessage
          Icon={CircleAlert}
          title={t('order.loadFailed')}
        >
          <ActionButton onClick={reloadOrders}>{t('kit.retry')}</ActionButton>
        </ListMessage>
      )}
      {isNothingFound && (
        <ListMessage
          Icon={SearchX}
          title={t('order.nothingFound')}
          text={t('order.nothingFoundText')}
        >
          <ActionButton onClick={showAllOrders}>{t('kit.reset')}</ActionButton>
        </ListMessage>
      )}
      {isListEmpty && (
        <ListMessage
          Icon={Package}
          title={t('order.empty')}
        >
          {addButton}
        </ListMessage>
      )}
      {pagedOrders && isListFilled && (
        <>
          <OrdersTable isUpdating={isPreviousOrdersShown}>
            {pagedOrders.content.map((order) => (
              <OrderRow
                key={order.id}
                order={order}
                isStatusChanging={isStatusChanging}
                onEdit={openEditForm}
                onStatusChange={selectStatus}
              />
            ))}
          </OrdersTable>
          <Pagination
            page={page}
            pageSize={PAGE_SIZE}
            totalPages={pagedOrders.totalPages}
            totalElements={pagedOrders.totalElements}
          />
        </>
      )}
      <OrderFormDialog
        order={editedOrder}
        isOpen={isFormOpen}
        finalFocus={() => getFocusAfterClose(editedOrder)}
        onSaved={finishSaving}
        onClose={closeForm}
      />
      {statusChange && (
        <>
          <OrderPaymentDialog
            change={statusChange}
            isOpen={isStatusDialogOpen && isPaymentConfirmed(statusChange)}
            isPending={isStatusChanging}
            finalFocus={() => getFocusAfterClose(statusChange.order)}
            onConfirm={sendStatusChange}
            onClose={closeStatusDialog}
          />
          <OrderBonusDialog
            change={statusChange}
            isOpen={isStatusDialogOpen && isBonusRevoked(statusChange)}
            isPending={isStatusChanging}
            finalFocus={() => getFocusAfterClose(statusChange.order)}
            onConfirm={sendStatusChange}
            onClose={closeStatusDialog}
          />
        </>
      )}
    </div>
  );
}
