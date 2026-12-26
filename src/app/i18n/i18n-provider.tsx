import { type JSX, type ReactNode, useEffect } from 'react';
import { IntlProvider, type Messages } from 'use-intl';

import { type Locale, useLocaleStore } from '@/shared/i18n';

import { messages } from './messages';

interface I18nProviderProps {
  children: ReactNode;
}

export function I18nProvider({ children }: I18nProviderProps): JSX.Element {
  const locale = useLocaleStore<Locale>((state) => state.locale);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return (
    <IntlProvider
      locale={locale}
      messages={messages[locale] satisfies Messages}
    >
      {children}
    </IntlProvider>
  );
}
