import type { JSX } from 'react';

import { ExtraIngredientsSection } from './extra-ingredients-section';

export function ExtrasPage(): JSX.Element {
  return (
    <main className="flex-1 p-4 lg:p-6 2xl:p-10">
      <ExtraIngredientsSection />
    </main>
  );
}
