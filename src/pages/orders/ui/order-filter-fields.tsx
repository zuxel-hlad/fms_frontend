import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { OrderStatus, PaymentType, useOrderFilters } from '@/entities/order';
import { FilterField, SelectField } from '@/shared/kit';

interface OrderFilterFieldsProps {
  className?: string;
}

export function OrderFilterFields({ className }: OrderFilterFieldsProps): JSX.Element {
  const t = useTranslations<'order'>('order');
  const { filters, changeFilter } = useOrderFilters();

  const statusOptions = Object.values(OrderStatus).map((status) => ({ value: status, label: t(`statuses.${status}`) }));
  const paymentOptions = Object.values(PaymentType).map((type) => ({ value: type, label: t(`payments.${type}`) }));

  return (
    <>
      <FilterField
        kind="integer"
        label={t('id')}
        value={filters.orderId}
        className={className}
        onApply={(orderId) => changeFilter('orderId', orderId)}
      />
      <SelectField<OrderStatus | ''>
        label={t('status')}
        value={filters.status}
        options={[{ value: '', label: t('allStatuses') }, ...statusOptions]}
        className={className}
        onSelect={(status) => changeFilter('status', status)}
      />
      <SelectField<PaymentType | ''>
        label={t('payment')}
        value={filters.paymentType}
        options={[{ value: '', label: t('allPayments') }, ...paymentOptions]}
        className={className}
        onSelect={(paymentType) => changeFilter('paymentType', paymentType)}
      />
      <FilterField
        kind="date"
        label={t('dateFrom')}
        value={filters.dateFrom}
        className={className}
        onApply={(dateFrom) => changeFilter('dateFrom', dateFrom)}
      />
      <FilterField
        kind="date"
        label={t('dateTo')}
        value={filters.dateTo}
        className={className}
        onApply={(dateTo) => changeFilter('dateTo', dateTo)}
      />
    </>
  );
}
