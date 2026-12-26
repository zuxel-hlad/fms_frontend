import type { JSX } from 'react';
import { isRouteErrorResponse, Link, useRouteError } from 'react-router';
import { useTranslations } from 'use-intl';

import { buttonVariants } from '@/shared/ui/button';

export function ErrorPage(): JSX.Element {
  const t = useTranslations<'error'>('error');
  const error = useRouteError();
  const isNotFound = !error || (isRouteErrorResponse(error) && error.status === 404);

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-4">
      <h1 className="text-2xl font-medium">{t(isNotFound ? 'notFound' : 'unexpected')}</h1>
      <Link
        to="/"
        className={buttonVariants()}
      >
        {t('goHome')}
      </Link>
    </main>
  );
}
