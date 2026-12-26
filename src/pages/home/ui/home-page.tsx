import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { Button } from '@/shared/ui/button';

export function HomePage(): JSX.Element {
  const t = useTranslations<'home'>('home');

  return (
    <main className="flex min-h-svh items-center justify-center">
      <Button>{t('clickMe')}</Button>
    </main>
  );
}
