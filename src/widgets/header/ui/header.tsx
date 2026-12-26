import type { JSX } from 'react';
import { Link } from 'react-router';

import { LogoutButton } from '@/features/auth';
import { LanguageSwitcher, Logo, ThemeToggle } from '@/shared/kit';
import { cn } from '@/shared/lib/utils';

interface HeaderProps {
  title?: string;
}

export function Header({ title }: HeaderProps): JSX.Element {
  return (
    <header
      className={cn(
        'flex min-h-14 shrink-0 flex-wrap items-center gap-2 px-4 lg:h-18 lg:flex-nowrap lg:border-b lg:bg-card lg:px-8 2xl:px-12',
        title && 'gap-y-1.5 bg-card pt-1.5 lg:px-6 lg:pt-0 2xl:px-10',
      )}
    >
      {title && (
        <h1 className="order-last -mx-4 w-[calc(100%+2rem)] border-t bg-background px-4 pt-4 text-[26px] font-bold lg:order-first lg:mx-0 lg:mr-auto lg:w-auto lg:border-t-0 lg:bg-transparent lg:p-0">
          {title}
        </h1>
      )}
      <div className={cn('flex w-full items-center gap-2', title && 'lg:w-auto')}>
        <Link
          to="/orders"
          className={cn('mr-auto rounded-lg', title && 'lg:hidden')}
        >
          <Logo />
        </Link>
        <LanguageSwitcher />
        <ThemeToggle />
        <LogoutButton />
      </div>
    </header>
  );
}
