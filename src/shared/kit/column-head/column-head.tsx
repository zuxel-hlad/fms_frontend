import type { JSX, ReactNode } from 'react';

import { cn } from '@/shared/lib/utils';
import { TableHead } from '@/shared/ui/table';

interface ColumnHeadProps {
  className?: string;
  children: ReactNode;
}

export function ColumnHead({ className, children }: ColumnHeadProps): JSX.Element {
  return (
    <TableHead className={cn('text-xs font-bold tracking-wider text-subtle-foreground uppercase', className)}>
      {children}
    </TableHead>
  );
}
