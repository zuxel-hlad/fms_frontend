import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

export function FooterLegal(): JSX.Element {
  const t = useTranslations<'footer'>('footer');

  return (
    <div className="flex justify-between gap-8 border-t pt-4 text-[13px] text-muted-foreground">
      <span>© HotBox Pizza. {t('rights')}</span>
      <span>{t('credits')}</span>
    </div>
  );
}
