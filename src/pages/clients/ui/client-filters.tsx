import { Search } from 'lucide-react';
import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { useClientFilters } from '@/entities/client';
import { FilterField } from '@/shared/kit';

export function ClientFilters(): JSX.Element {
  const t = useTranslations();
  const { filters, changeFilter } = useClientFilters();

  return (
    <div
      role="search"
      className="min-w-0 flex-1"
    >
      <FilterField
        label={t('kit.search')}
        icon={Search}
        placeholder={t('client.searchHint')}
        value={filters.search}
        onApply={(search) => changeFilter('search', search)}
      />
    </div>
  );
}
