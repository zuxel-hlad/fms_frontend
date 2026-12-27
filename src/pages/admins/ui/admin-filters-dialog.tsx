import { ListFilter } from 'lucide-react';
import { type JSX, useState } from 'react';
import { useTranslations } from 'use-intl';

import { useAdminFilters } from '@/entities/admin';
import { ActionButton, IconButton, Modal } from '@/shared/kit';

import { AdminIdFields } from './admin-id-fields';
import { ResetFiltersButton } from './reset-filters-button';

interface AdminFiltersDialogProps {
  resetCount: number;
  onReset: () => void;
}

export function AdminFiltersDialog({ resetCount, onReset }: AdminFiltersDialogProps): JSX.Element {
  const t = useTranslations<'kit'>('kit');
  const { filters, isFiltered } = useAdminFilters();
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const activeCount = [filters.orderId, filters.userId].filter(Boolean).length;

  const close = (): void => setIsOpen(false);

  return (
    <>
      <IconButton
        aria-label={t('openFilters', { count: activeCount })}
        className="relative rounded-xl bg-card sm:hidden"
        onClick={() => setIsOpen(true)}
      >
        <ListFilter />
        {activeCount > 0 && (
          <span
            aria-hidden="true"
            className="absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground"
          >
            {activeCount}
          </span>
        )}
      </IconButton>
      <Modal
        title={t('filters')}
        isOpen={isOpen}
        onClose={close}
      >
        <div className="flex flex-col gap-4">
          <AdminIdFields key={resetCount} />
          <div className="flex gap-2.5 *:flex-1">
            <ResetFiltersButton
              isFiltered={isFiltered}
              onReset={onReset}
            />
            <ActionButton onClick={close}>{t('done')}</ActionButton>
          </div>
        </div>
      </Modal>
    </>
  );
}
