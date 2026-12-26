import { LoaderCircle } from 'lucide-react';
import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

export function LoadingScreen(): JSX.Element {
  const t = useTranslations<'kit'>('kit');

  return (
    <div
      role="status"
      aria-label={t('loading')}
      className="flex min-h-svh items-center justify-center"
    >
      <LoaderCircle className="size-8 animate-spin text-primary" />
    </div>
  );
}
