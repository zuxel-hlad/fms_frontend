import type { ComponentProps, JSX } from 'react';

import { cn } from '@/shared/lib/utils';
import { Button } from '@/shared/ui/button';

interface ActionButtonProps extends Omit<ComponentProps<typeof Button>, 'size' | 'className'> {
  className?: string;
}

export function ActionButton({ className, ...props }: ActionButtonProps): JSX.Element {
  return (
    <Button
      className={cn(
        'h-13 rounded-xl text-[17px] font-semibold disabled:bg-disabled disabled:text-disabled-foreground disabled:opacity-100',
        className,
      )}
      {...props}
    />
  );
}
