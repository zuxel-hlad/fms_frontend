import routerEN from '@/app/router/i18n/en-US';
import routerUA from '@/app/router/i18n/uk-UA';
import { adminEN, adminUA } from '@/entities/admin';
import { authEN, authUA } from '@/entities/auth';
import { extraIngredientEN, extraIngredientUA } from '@/entities/extra-ingredient';
import { pizzaEN, pizzaUA } from '@/entities/pizza';
import { userEN, userUA } from '@/entities/user';
import { errorEN, errorUA } from '@/pages/error';
import type { Locale } from '@/shared/i18n';
import { kitEN, kitUA } from '@/shared/kit';
import { sidebarEN, sidebarUA } from '@/widgets/sidebar';

export const messages = {
  'uk-UA': {
    ...adminUA,
    ...authUA,
    ...extraIngredientUA,
    ...pizzaUA,
    ...userUA,
    ...errorUA,
    ...routerUA,
    ...kitUA,
    ...sidebarUA,
  },
  'en-US': {
    ...adminEN,
    ...authEN,
    ...extraIngredientEN,
    ...pizzaEN,
    ...userEN,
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
