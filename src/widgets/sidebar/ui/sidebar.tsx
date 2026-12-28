import type { JSX } from 'react';
import { Link, NavLink } from 'react-router';
import { useTranslations } from 'use-intl';

import { Logo } from '@/shared/kit';
import type { SidebarItem } from '@/widgets/sidebar/model/types';

interface SidebarProps {
  items: SidebarItem[];
}

export function Sidebar({ items }: SidebarProps): JSX.Element {
  const t = useTranslations<'sidebar'>('sidebar');

  return (
    <aside
      aria-label={t('menu')}
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-popover lg:sticky lg:top-0 lg:flex lg:h-svh lg:w-58 lg:shrink-0 lg:flex-col lg:gap-6 lg:overflow-x-hidden lg:overflow-y-auto lg:border-t-0 lg:border-r lg:bg-sidebar lg:px-4 lg:py-5 2xl:w-66"
    >
      <Link
        to="/orders"
        className="hidden shrink-0 rounded-lg px-2 lg:block"
      >
        <Logo
          caption={t('panel')}
          className="gap-2.5 lg:text-[17px]"
        />
      </Link>
      <nav className="flex h-16 overflow-x-auto lg:h-auto lg:flex-col lg:gap-1 lg:overflow-x-visible">
        {items.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            className="flex min-w-16 flex-auto flex-col items-center justify-center gap-1 text-[11px] font-semibold text-muted-foreground -outline-offset-2 aria-[current=page]:text-sidebar-accent-foreground lg:h-11 lg:min-w-0 lg:flex-none lg:flex-row lg:justify-start lg:gap-2.5 lg:rounded-lg lg:px-3 lg:text-[15px] lg:text-sidebar-foreground lg:aria-[current=page]:bg-sidebar-accent"
          >
            <Icon
              aria-hidden
              className="size-5.5 shrink-0 lg:size-5"
            />
            <span className="max-w-full truncate px-1 lg:px-0">{label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
