import routerEN from '@/app/router/i18n/en-US';
import routerUA from '@/app/router/i18n/uk-UA';
import { adminEN, adminUA } from '@/entities/admin';
import { authEN, authUA } from '@/entities/auth';
import { clientEN, clientUA } from '@/entities/client';
import { extraIngredientEN, extraIngredientUA } from '@/entities/extra-ingredient';
import { orderEN, orderUA } from '@/entities/order';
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
    ...clientUA,
    ...extraIngredientUA,
    ...orderUA,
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
    ...clientEN,
    ...extraIngredientEN,
    ...orderEN,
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
