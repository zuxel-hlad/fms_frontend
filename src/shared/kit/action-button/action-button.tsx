import { LoaderCircle } from 'lucide-react';
import type { ComponentProps, JSX } from 'react';

import { cn } from '@/shared/lib/utils';
import { Button } from '@/shared/ui/button';

interface ActionButtonProps extends Omit<ComponentProps<typeof Button>, 'size' | 'className'> {
  className?: string;
  isLoading?: boolean;
}

export function ActionButton({
  className,
  isLoading = false,
  disabled,
  children,
  ...props
}: ActionButtonProps): JSX.Element {
  return (
    <Button
      className={cn(
        'h-13 gap-2 rounded-xl text-[17px] font-semibold disabled:bg-disabled disabled:text-disabled-foreground disabled:opacity-100 aria-disabled:pointer-events-none',
        className,
      )}
      disabled={disabled || isLoading}
      focusableWhenDisabled={isLoading}
      {...props}
    >
      {isLoading && (
        <LoaderCircle
          strokeWidth={2.5}
          className="size-4.5 animate-spin"
        />
      )}
      {children}
    </Button>
  );
}
