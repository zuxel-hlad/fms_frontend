import { cva, type VariantProps } from 'class-variance-authority';
import type { JSX } from 'react';

import { cn } from '@/shared/lib/utils';

import { LogoMark } from './logo-mark';

const logoVariants = cva('inline-flex items-center gap-2 text-[17px] font-bold [&_svg]:size-8', {
  variants: {
    size: {
      default: 'lg:text-xl lg:[&_svg]:size-9',
      sm: '',
    },
  },
  defaultVariants: {
    size: 'default',
  },
});

interface LogoProps extends VariantProps<typeof logoVariants> {
  className?: string;
}

export function Logo({ size, className }: LogoProps): JSX.Element {
  return (
    <span className={cn(logoVariants({ size }), className)}>
      <LogoMark />
      HotBox
    </span>
  );
}
