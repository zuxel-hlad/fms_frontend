import type { JSX } from 'react';
import { Outlet } from 'react-router';

import { Header } from '@/widgets/header';

export function AuthLayout(): JSX.Element {
  return (
    <div className="flex min-h-svh flex-col">
      <Header />
      <Outlet />
    </div>
  );
}
