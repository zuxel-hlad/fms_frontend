import { ListFilter } from 'lucide-react';
import { type JSX, type ReactNode, useState } from 'react';
import { useTranslations } from 'use-intl';

import { ActionButton } from '@/shared/kit/action-button';
import { IconButton } from '@/shared/kit/icon-button';
import { Modal } from '@/shared/kit/modal';
import { ResetFiltersButton } from '@/shared/kit/reset-filters-button';
import { cn } from '@/shared/lib/utils';

interface FiltersDialogProps {
  activeCount: number;
  isFiltered: boolean;
  className?: string;
  onReset: () => void;
  children: ReactNode;
}

export function FiltersDialog({
  activeCount,
  isFiltered,
  className,
  onReset,
  children,
}: FiltersDialogProps): JSX.Element {
  const t = useTranslations<'kit'>('kit');
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const close = (): void => setIsOpen(false);

  return (
    <>
      <IconButton
        aria-label={t('openFilters', { count: activeCount })}
        className={cn('relative rounded-xl bg-card', className)}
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
          {children}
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
