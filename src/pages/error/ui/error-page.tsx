import { Lock } from 'lucide-react';
import type { JSX } from 'react';
import { isRouteErrorResponse, Link, useRouteError } from 'react-router';
import { useTranslations } from 'use-intl';

import { useLogout } from '@/entities/auth';
import { ErrorKind } from '@/pages/error/model/types';
import { ActionButton } from '@/shared/kit';
import { cn } from '@/shared/lib/utils';
import { buttonVariants } from '@/shared/ui/button';
import { Header } from '@/widgets/header';

const ERROR_CONTENT = {
  [ErrorKind.FORBIDDEN]: { code: '', titleKey: 'auth.accessDenied', textKey: 'auth.accessDeniedText' },
  [ErrorKind.NOT_FOUND]: { code: '404', titleKey: 'error.notFound', textKey: 'error.notFoundText' },
  [ErrorKind.UNEXPECTED]: { code: '500', titleKey: 'error.unexpected', textKey: 'error.unexpectedText' },
} as const;

const getErrorKind = (error: unknown): ErrorKind => {
  if (!error) return ErrorKind.NOT_FOUND;
  if (!isRouteErrorResponse(error)) return ErrorKind.UNEXPECTED;
  if (error.status === 403) return ErrorKind.FORBIDDEN;
  if (error.status === 404) return ErrorKind.NOT_FOUND;

  return ErrorKind.UNEXPECTED;
};

export function ErrorPage(): JSX.Element {
  const t = useTranslations();
  const { logout } = useLogout();
  const errorKind = getErrorKind(useRouteError());
  const { code, titleKey, textKey } = ERROR_CONTENT[errorKind];

  const isForbidden = errorKind === ErrorKind.FORBIDDEN;
  const isUnexpectedError = errorKind === ErrorKind.UNEXPECTED;
  const homeLinkVariant = isUnexpectedError ? 'outline' : 'default';

  const reloadPage = (): void => window.location.reload();

  return (
    <div className="flex min-h-svh flex-col">
      <Header />
      <main className="flex flex-1 items-center justify-center px-4 py-6 lg:px-8">
        <div className="flex w-full max-w-140 flex-col gap-4">
          {code && (
            <span className="text-[88px] leading-none font-bold tracking-tight text-accent-foreground lg:text-[128px]">
              {code}
            </span>
          )}
          {isForbidden && (
            <span className="flex size-18 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
              <Lock
                aria-hidden
                className="size-9"
              />
            </span>
          )}
          <h1 className="text-[26px] leading-tight font-bold lg:text-4xl">{t(titleKey)}</h1>
          <p className="text-base leading-6 text-subtle-foreground">{t(textKey)}</p>
          <div className="mt-2 flex flex-col gap-2.5 sm:flex-row">
            {isForbidden && <ActionButton onClick={logout}>{t('auth.logout')}</ActionButton>}
            {isUnexpectedError && <ActionButton onClick={reloadPage}>{t('error.reload')}</ActionButton>}
            {!isForbidden && (
              <Link
                to="/"
                className={cn(buttonVariants({ variant: homeLinkVariant, size: 'action' }))}
              >
                {t('error.goHome')}
              </Link>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
