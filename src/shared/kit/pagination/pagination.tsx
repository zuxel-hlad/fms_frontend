import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { getPageItems } from './get-page-items';
import { PageLink } from './page-link';

interface PaginationProps {
  page: number;
  pageSize: number;
  totalPages: number;
  totalElements: number;
}

export function Pagination({ page, pageSize, totalPages, totalElements }: PaginationProps): JSX.Element {
  const t = useTranslations<'kit'>('kit');

  const firstElement = (page - 1) * pageSize + 1;
  const lastElement = Math.min(page * pageSize, totalElements);

  return (
    <div className="flex min-h-10 items-center justify-between gap-3 text-sm text-subtle-foreground">
      <span className="tabular-nums">
        {t('pageRange', { first: firstElement, last: lastElement, total: totalElements })}
        <span className="max-sm:hidden"> · {t('perPage', { count: pageSize })}</span>
      </span>
      {totalPages > 1 && (
        <nav
          aria-label={t('pages')}
          className="flex items-center gap-1.5"
        >
          <PageLink
            page={page - 1}
            label={t('previousPage')}
            isDisabled={page === 1}
          >
            <ChevronLeft className="size-4" />
          </PageLink>
          <span className="px-1.5 tabular-nums sm:hidden">{t('pageOfTotal', { page, total: totalPages })}</span>
          <ol className="flex items-center gap-1.5 max-sm:hidden">
            {getPageItems(page, totalPages).map((item) => (
              <li
                key={item.page}
                className="flex items-center gap-1.5"
              >
                {item.hasGapBefore && <span aria-hidden="true">…</span>}
                <PageLink
                  page={item.page}
                  isCurrent={item.page === page}
                >
                  {item.page}
                </PageLink>
              </li>
            ))}
          </ol>
          <PageLink
            page={page + 1}
            label={t('nextPage')}
            isDisabled={page === totalPages}
          >
            <ChevronRight className="size-4" />
          </PageLink>
        </nav>
      )}
    </div>
  );
}
