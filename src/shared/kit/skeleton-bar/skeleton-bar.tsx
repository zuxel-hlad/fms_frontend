import type { JSX } from 'react';

import { cn } from '@/shared/lib/utils';

interface SkeletonBarProps {
  className?: string;
}

export function SkeletonBar({ className }: SkeletonBarProps): JSX.Element {
  return (
    <span className={cn('block h-4 animate-pulse rounded-sm bg-skeleton motion-reduce:animate-none', className)} />
  );
}
