import type { JSX } from 'react';
import { Outlet } from 'react-router';

import { Footer } from '@/widgets/footer';
import { Header } from '@/widgets/header';

export function MainLayout(): JSX.Element {
  return (
    <div className="flex min-h-svh flex-col">
      <Header />
      <Outlet />
      <Footer />
    </div>
  );
}
