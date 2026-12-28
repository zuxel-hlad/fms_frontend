import type { JSX } from 'react';

import { OrdersSection } from './orders-section';

export function OrdersPage(): JSX.Element {
  return (
    <main className="flex-1 p-4 lg:p-6 2xl:p-10">
      <OrdersSection />
    </main>
  );
}
