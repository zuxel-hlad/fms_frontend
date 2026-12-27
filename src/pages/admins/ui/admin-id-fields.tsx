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
        isInteger
        label={t('orderId')}
        value={filters.orderId}
        className={className}
        onApply={(orderId) => changeFilter('orderId', orderId)}
      />
      <FilterField
        isInteger
        label={t('userId')}
        value={filters.userId}
        className={className}
        onApply={(userId) => changeFilter('userId', userId)}
      />
    </>
  );
}
