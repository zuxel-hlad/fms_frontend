import { CircleAlert, type LucideIcon } from 'lucide-react';
import { type ComponentProps, type JSX, type ReactNode, useId } from 'react';

import { cn } from '@/shared/lib/utils';
import { Input } from '@/shared/ui/input';

export interface FormFieldProps extends Omit<ComponentProps<'input'>, 'className' | 'id'> {
  label: string;
  isLabelHidden?: boolean;
  icon?: LucideIcon;
  labelAction?: ReactNode;
  trailing?: ReactNode;
  error?: string;
  hint?: ReactNode;
}

export function FormField({
  label,
  isLabelHidden = false,
  icon: Icon,
  labelAction,
  trailing,
  error,
  hint,
  ...props
}: FormFieldProps): JSX.Element {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-2 gap-y-1.5">
      <label
        htmlFor={id}
        className={cn('text-sm font-semibold', isLabelHidden && 'sr-only')}
      >
        {label}
      </label>
      <div
        className={cn(
          'col-span-2 flex h-13 items-center gap-2.5 rounded-xl border bg-muted pr-1.5 pl-3.5 transition-colors focus-within:bg-card focus-within:ring-1 has-disabled:bg-disabled',
          error
            ? 'border-destructive bg-card ring-1 ring-destructive'
            : 'border-border focus-within:border-ring focus-within:ring-ring not-focus-within:hover:border-input',
        )}
      >
        {Icon && (
          <Icon
            aria-hidden="true"
            className="size-4.5 shrink-0 text-muted-foreground"
          />
        )}
        <Input
          {...props}
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={error || hint ? errorId : undefined}
          className="h-full flex-1 rounded-none border-0 bg-transparent px-0 focus-visible:ring-0 disabled:bg-transparent aria-invalid:ring-0 md:text-base dark:bg-transparent dark:disabled:bg-transparent"
        />
        {trailing}
      </div>
      <p
        id={errorId}
        aria-live="polite"
        className={cn(
          'col-span-2 flex min-h-5 items-center gap-1.5 text-[13px]',
          error ? 'text-destructive' : 'text-muted-foreground',
        )}
      >
        {!error && hint}
        {error && (
          <>
            <CircleAlert
              aria-hidden="true"
              className="size-4 shrink-0"
            />
            {error}
          </>
        )}
      </p>
      {labelAction && <div className="col-start-2 row-start-1 text-sm font-semibold">{labelAction}</div>}
    </div>
  );
}
