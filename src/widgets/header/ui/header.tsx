import type { JSX } from 'react';
import { Link } from 'react-router';

import { LanguageSwitcher, Logo, ThemeToggle } from '@/shared/kit';

export function Header(): JSX.Element {
  return (
    <header className="flex h-14 shrink-0 items-center gap-2 px-4 lg:h-18 lg:border-b lg:bg-card lg:px-8 2xl:px-12">
      <Link
        to="/"
        className="mr-auto rounded-lg"
      >
        <Logo />
      </Link>
      <LanguageSwitcher />
      <ThemeToggle />
    </header>
  );
}
