import type { JSX, MouseEvent, ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router';

import { getPageSearch } from '@/shared/lib/page-param';
import { cn } from '@/shared/lib/utils';

interface PageLinkProps {
  page: number;
  label?: string;
  isCurrent?: boolean;
  isDisabled?: boolean;
  children: ReactNode;
}

export function PageLink({ page, label, isCurrent = false, isDisabled = false, children }: PageLinkProps): JSX.Element {
  const [searchParams] = useSearchParams();

  const stayWhenDisabled = (event: MouseEvent): void => {
    if (isDisabled) {
      event.preventDefault();
    }
  };

  return (
    <Link
      to={{ search: getPageSearch(searchParams, page) }}
      aria-label={label}
      aria-current={isCurrent ? 'page' : undefined}
      aria-disabled={isDisabled}
      onClick={stayWhenDisabled}
      className={cn(
        'flex size-10 items-center justify-center rounded-[10px] border text-sm font-semibold tabular-nums transition-colors hover:bg-muted aria-disabled:cursor-default aria-disabled:bg-transparent aria-disabled:text-disabled-foreground',
        isCurrent && 'border-primary bg-primary font-bold text-primary-foreground hover:bg-primary',
      )}
    >
      {children}
    </Link>
  );
}
