import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { type Locale, locales, useLocaleStore } from '@/shared/i18n';
import { cn } from '@/shared/lib/utils';
import { Button } from '@/shared/ui/button';

const LOCALE_LABELS: Record<Locale, string> = {
  'uk-UA': 'UA',
  'en-US': 'EN',
};

interface LanguageSwitcherProps {
  className?: string;
}

export function LanguageSwitcher({ className }: LanguageSwitcherProps): JSX.Element {
  const t = useTranslations<'kit'>('kit');
  const currentLocale = useLocaleStore<Locale>((state) => state.locale);
  const setLocale = useLocaleStore<(locale: Locale) => void>((state) => state.setLocale);

  return (
    <div
      role="group"
      aria-label={t('language')}
      className={cn('relative grid h-11 grid-cols-2 rounded-lg border p-1', className)}
    >
      <span
        aria-hidden="true"
        className={cn(
          'absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-md bg-foreground transition-transform duration-200 motion-reduce:transition-none',
          currentLocale === locales[1] && 'translate-x-full',
        )}
      />
      {locales.map((locale) => (
        <Button
          key={locale}
          variant="ghost"
          aria-pressed={locale === currentLocale}
          onClick={() => setLocale(locale)}
          className="relative h-full rounded-md text-[13px] font-semibold text-subtle-foreground hover:bg-transparent aria-pressed:text-background aria-pressed:hover:text-background dark:hover:bg-transparent"
        >
          {LOCALE_LABELS[locale]}
        </Button>
      ))}
    </div>
  );
}
