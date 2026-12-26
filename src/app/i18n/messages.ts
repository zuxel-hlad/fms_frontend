import { authEN, authUA } from '@/entities/auth';
import { errorEN, errorUA } from '@/pages/error';
import { homeEN, homeUA } from '@/pages/home';
import type { Locale } from '@/shared/i18n';
import { kitEN, kitUA } from '@/shared/kit';
import { footerEN, footerUA } from '@/widgets/footer';

export const messages = {
  'uk-UA': {
    ...authUA,
    ...errorUA,
    ...homeUA,
    ...kitUA,
    ...footerUA,
  },
  'en-US': {
    ...authEN,
    ...errorEN,
    ...homeEN,
    ...kitEN,
    ...footerEN,
  },
} satisfies Record<Locale, object>;

declare module 'use-intl' {
  interface AppConfig {
    Locale: Locale;
    Messages: (typeof messages)['uk-UA'];
  }
}
