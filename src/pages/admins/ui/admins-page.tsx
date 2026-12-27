import type { JSX } from 'react';

import { AdminsSection } from './admins-section';

export function AdminsPage(): JSX.Element {
  return (
    <main className="flex-1 p-4 lg:p-6 2xl:p-10">
      <AdminsSection />
    </main>
  );
}
