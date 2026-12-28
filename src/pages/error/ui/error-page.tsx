import type { JSX } from 'react';

import { Header } from '@/widgets/header';

import { ErrorContent } from './error-content';

export function ErrorPage(): JSX.Element {
  return (
    <div className="flex min-h-svh flex-col">
      <Header />
      <ErrorContent />
    </div>
  );
}
