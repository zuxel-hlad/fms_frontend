import routerEN from '@/app/router/i18n/en-US';
import routerUA from '@/app/router/i18n/uk-UA';
import { authEN, authUA } from '@/entities/auth';
import { errorEN, errorUA } from '@/pages/error';
import type { Locale } from '@/shared/i18n';
import { kitEN, kitUA } from '@/shared/kit';
import { sidebarEN, sidebarUA } from '@/widgets/sidebar';

export const messages = {
  'uk-UA': {
    ...authUA,
    ...errorUA,
    ...routerUA,
    ...kitUA,
    ...sidebarUA,
  },
  'en-US': {
    ...authEN,
    ...errorEN,
    ...routerEN,
    ...kitEN,
    ...sidebarEN,
  },
} satisfies Record<Locale, object>;

declare module 'use-intl' {
  interface AppConfig {
    Locale: Locale;
    Messages: (typeof messages)['uk-UA'];
  }
}
