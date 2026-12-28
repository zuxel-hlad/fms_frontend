import type { JSX } from 'react';

import { cn } from '@/shared/lib/utils';

import { LogoMark } from './logo-mark';

interface LogoProps {
  caption?: string;
  className?: string;
}

export function Logo({ caption, className }: LogoProps): JSX.Element {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 text-[17px] font-bold lg:text-xl [&_svg]:size-8 lg:[&_svg]:size-9',
        className,
      )}
    >
      <LogoMark />
      {caption ? (
        <span className="flex flex-col">
          HotBox
          <span className="text-xs font-normal text-muted-foreground">{caption}</span>
        </span>
      ) : (
        'HotBox'
      )}
    </span>
  );
}
