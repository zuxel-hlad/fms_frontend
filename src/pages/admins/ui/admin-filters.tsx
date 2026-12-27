import { Search } from 'lucide-react';
import { Fragment, type JSX, useState } from 'react';
import { useTranslations } from 'use-intl';

import { useAdminFilters } from '@/entities/admin';
import { FilterField } from '@/shared/kit';

import { AdminFiltersDialog } from './admin-filters-dialog';
import { AdminIdFields } from './admin-id-fields';
import { ResetFiltersButton } from './reset-filters-button';

export function AdminFilters(): JSX.Element {
  const t = useTranslations();
  const { filters, isFiltered, changeFilter, resetFilters } = useAdminFilters();
  const [resetCount, setResetCount] = useState<number>(0);

  const resetFields = (): void => {
    resetFilters();
    setResetCount((prev) => prev + 1);
  };

  return (
    <div
      role="search"
      className="flex min-w-0 flex-1 items-end gap-2.5"
    >
      <Fragment key={resetCount}>
        <FilterField
          label={t('kit.search')}
          icon={Search}
          placeholder={t('admin.searchHint')}
          value={filters.search}
          className="flex-1"
          onApply={(search) => changeFilter('search', search)}
        />
        <AdminIdFields className="w-32 max-sm:hidden" />
      </Fragment>
      <ResetFiltersButton
        isFiltered={isFiltered}
        className="h-11 px-4 text-[15px] max-sm:hidden"
        onReset={resetFields}
      />
      <AdminFiltersDialog
        resetCount={resetCount}
        onReset={resetFields}
      />
    </div>
  );
}
