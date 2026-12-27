import type { JSX } from 'react';

import { PizzasSection } from './pizzas-section';

export function PizzasPage(): JSX.Element {
  return (
    <main className="flex-1 p-4 lg:p-6 2xl:p-10">
      <PizzasSection />
    </main>
  );
}
