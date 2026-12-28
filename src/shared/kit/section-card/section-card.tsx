import type { JSX, ReactNode } from 'react';

import { cn } from '@/shared/lib/utils';

interface SectionCardProps {
  className?: string;
  children: ReactNode;
}

export function SectionCard({ className, children }: SectionCardProps): JSX.Element {
  return (
    <section className={cn('rounded-xl border border-card-border bg-card p-6 shadow-sm', className)}>
      {children}
    </section>
  );
}
