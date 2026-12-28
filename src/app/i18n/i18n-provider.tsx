import { type JSX, type ReactNode, useEffect } from 'react';
import { IntlProvider, type Messages } from 'use-intl';

import { type Locale, useLocaleStore } from '@/shared/i18n';

import { messages } from './messages';

const { timeZone } = Intl.DateTimeFormat().resolvedOptions();

interface I18nProviderProps {
  children: ReactNode;
}

const applyLocale = (locale: Locale): void => {
  document.documentElement.lang = locale;
};

export function I18nProvider({ children }: I18nProviderProps): JSX.Element {
  const locale = useLocaleStore<Locale>((state) => state.locale);

  useEffect(() => applyLocale(locale), [locale]);

  return (
    <IntlProvider
      locale={locale}
      timeZone={timeZone}
      messages={messages[locale] satisfies Messages}
    >
      {children}
    </IntlProvider>
  );
}
