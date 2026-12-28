import type { JSX } from 'react';
import { Outlet, type UIMatch, useMatches } from 'react-router';
import { useTranslations } from 'use-intl';

import { adminRoutes } from '@/app/router/admin-routes';
import type { PageHandle } from '@/app/router/types';
import { Header } from '@/widgets/header';
import { Sidebar, type SidebarItem } from '@/widgets/sidebar';

export function MainLayout(): JSX.Element {
  const t = useTranslations<'router'>('router');
  const matches = useMatches() as UIMatch<unknown, PageHandle | undefined>[];
  const titleKey = matches.at(-1)?.handle?.titleKey;
  const title = titleKey && t(titleKey);
  const menuItems: SidebarItem[] = adminRoutes.map(({ path, handle }) => ({
    to: path,
    label: t(handle.titleKey),
    Icon: handle.Icon,
  }));

  return (
    <div className="flex min-h-svh">
      <Sidebar items={menuItems} />
      <div className="flex min-w-0 flex-1 flex-col pb-16 lg:pb-0">
        <Header title={title} />
        <Outlet />
      </div>
    </div>
  );
}
