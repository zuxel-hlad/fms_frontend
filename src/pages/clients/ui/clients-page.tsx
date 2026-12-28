import type { JSX } from 'react';

import { ClientsSection } from './clients-section';

export function ClientsPage(): JSX.Element {
  return (
    <main className="flex-1 p-4 lg:p-6 2xl:p-10">
      <ClientsSection />
    </main>
  );
}
