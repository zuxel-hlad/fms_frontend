import type { JSX } from 'react';

import { useAdminFilters } from '@/entities/admin';
import { FiltersDialog } from '@/shared/kit';

import { AdminIdFields } from './admin-id-fields';

interface AdminFiltersDialogProps {
  resetCount: number;
  onReset: () => void;
}

export function AdminFiltersDialog({ resetCount, onReset }: AdminFiltersDialogProps): JSX.Element {
  const { filters, isFiltered } = useAdminFilters();

  const activeCount = [filters.orderId, filters.userId].filter(Boolean).length;

  return (
    <FiltersDialog
      activeCount={activeCount}
      isFiltered={isFiltered}
      className="sm:hidden"
      onReset={onReset}
    >
      <AdminIdFields key={resetCount} />
    </FiltersDialog>
  );
}
