import { errorEN, errorUA } from '@/pages/error';
import { homeEN, homeUA } from '@/pages/home';
import type { Locale } from '@/shared/i18n';

const ukMessages = {
  ...errorUA,
  ...homeUA,
};

export const messages = {
  'uk-UA': ukMessages,
  'en-US': {
    ...errorEN,
    ...homeEN,
  },
} satisfies Record<Locale, typeof ukMessages>;

declare module 'use-intl' {
  interface AppConfig {
    Locale: Locale;
    Messages: typeof ukMessages;
  }
}
