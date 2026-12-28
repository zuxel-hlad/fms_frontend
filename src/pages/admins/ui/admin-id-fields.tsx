import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { useAdminFilters } from '@/entities/admin';
import { FilterField } from '@/shared/kit';

interface AdminIdFieldsProps {
  className?: string;
}

export function AdminIdFields({ className }: AdminIdFieldsProps): JSX.Element {
  const t = useTranslations<'admin'>('admin');
  const { filters, changeFilter } = useAdminFilters();

  return (
    <>
      <FilterField
        kind="integer"
        label={t('orderId')}
        value={filters.orderId}
        className={className}
        onApply={(orderId) => changeFilter('orderId', orderId)}
      />
      <FilterField
        kind="integer"
        label={t('userId')}
        value={filters.userId}
        className={className}
        onApply={(userId) => changeFilter('userId', userId)}
      />
    </>
  );
}
