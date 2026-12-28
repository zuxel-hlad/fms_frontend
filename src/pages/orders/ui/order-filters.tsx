import { Search } from 'lucide-react';
import { Fragment, type JSX, useState } from 'react';
import { useTranslations } from 'use-intl';

import { useOrderFilters } from '@/entities/order';
import { FilterField, FiltersDialog, ResetFiltersButton } from '@/shared/kit';

import { OrderFilterFields } from './order-filter-fields';

export function OrderFilters(): JSX.Element {
  const t = useTranslations();
  const { filters, isFiltered, changeFilter, resetFilters } = useOrderFilters();
  const [resetCount, setResetCount] = useState<number>(0);

  const { search, ...dialogFilters } = filters;
  const activeCount = Object.values(dialogFilters).filter(Boolean).length;

  const resetFields = (): void => {
    resetFilters();
    setResetCount((prev) => prev + 1);
  };

  return (
    <div
      role="search"
      className="flex min-w-0 flex-1 items-end gap-2.5 lg:flex-wrap"
    >
      <Fragment key={resetCount}>
        <FilterField
          label={t('kit.search')}
          icon={Search}
          placeholder={t('order.searchHint')}
          value={search}
          className="flex-1 lg:min-w-60"
          onApply={(text) => changeFilter('search', text)}
        />
        <OrderFilterFields className="w-40 max-lg:hidden" />
      </Fragment>
      <ResetFiltersButton
        isFiltered={isFiltered}
        className="h-11 px-4 text-[15px] max-lg:hidden"
        onReset={resetFields}
      />
      <FiltersDialog
        activeCount={activeCount}
        isFiltered={isFiltered}
        className="lg:hidden"
        onReset={resetFields}
      >
        <OrderFilterFields key={resetCount} />
      </FiltersDialog>
    </div>
  );
}
