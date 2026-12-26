import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

const LINKS = ['delivery', 'bonuses', 'contacts'] as const;

export function FooterNav(): JSX.Element {
  const t = useTranslations<'footer'>('footer');

  return (
    <nav
      aria-label={t('navigation')}
      className="flex gap-8"
    >
      {LINKS.map((link) => (
        <a
          key={link}
          href="#"
          className="underline hover:text-foreground"
        >
          {t(link)}
        </a>
      ))}
    </nav>
  );
}
