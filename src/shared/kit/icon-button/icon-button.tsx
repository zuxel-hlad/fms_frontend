import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps, JSX } from 'react';

import { cn } from '@/shared/lib/utils';
import { Button } from '@/shared/ui/button';

const iconButtonVariants = cva("[&_svg:not([class*='size-'])]:size-5", {
  variants: {
    variant: {
      outline: 'border-border',
      ghost: '',
    },
    size: {
      default: 'size-11',
      sm: 'size-10',
    },
  },
  defaultVariants: {
    variant: 'outline',
    size: 'default',
  },
});

export interface IconButtonProps
  extends
    Omit<ComponentProps<typeof Button>, 'variant' | 'size' | 'className' | 'aria-label'>,
    VariantProps<typeof iconButtonVariants> {
  'aria-label': string;
  className?: string;
}

export function IconButton({ variant, size, className, ...props }: IconButtonProps): JSX.Element {
  return (
    <Button
      variant="ghost"
      size="icon"
      className={cn(iconButtonVariants({ variant, size }), className)}
      {...props}
    />
  );
}
