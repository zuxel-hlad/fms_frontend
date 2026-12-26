import type { JSX } from 'react';
import { isRouteErrorResponse, Link, useRouteError } from 'react-router';
import { useTranslations } from 'use-intl';

import { getRefreshToken, removeTokens } from '@/shared/api';
import { Button, buttonVariants } from '@/shared/ui/button';

export function ErrorPage(): JSX.Element {
  const t = useTranslations();
  const error = useRouteError();
  const status = isRouteErrorResponse(error) ? error.status : undefined;
  const isForbidden = status === 403;
  const isNotFound = !error || status === 404;
  const canLogOut = isForbidden || (!isNotFound && Boolean(getRefreshToken()));

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-4">
      <h1 className="text-2xl font-medium">
        {isForbidden ? t('auth.accessDenied') : t(isNotFound ? 'error.notFound' : 'error.unexpected')}
      </h1>
      <div className="flex gap-2">
        {!isForbidden && (
          <Link
            to="/"
            className={buttonVariants()}
          >
            {t('error.goHome')}
          </Link>
        )}
        {canLogOut && (
          <Button
            variant={isForbidden ? 'default' : 'outline'}
            onClick={removeTokens}
          >
            {t('auth.logout')}
          </Button>
        )}
      </div>
    </main>
  );
}
