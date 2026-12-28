import { ChevronDown } from 'lucide-react';
import { type JSX, useId } from 'react';

import { ActionButton } from '@/shared/kit/action-button';
import { cn } from '@/shared/lib/utils';
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '@/shared/ui/dropdown-menu';

import { SelectItems, type SelectOption } from './select-items';

interface SelectFieldProps<Value extends string> {
  label: string;
  value: Value;
  options: SelectOption<Value>[];
  className?: string;
  onSelect: (value: Value) => void;
}

export function SelectField<Value extends string>({
  label,
  value,
  options,
  className,
  onSelect,
}: SelectFieldProps<Value>): JSX.Element {
  const id = useId();

  const labelId = `${id}-label`;
  const valueId = `${id}-value`;
  const selectedOption = options.find((option) => option.value === value);

  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      <span
        id={labelId}
        className="text-xs font-semibold text-subtle-foreground"
      >
        {label}
      </span>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <ActionButton
              variant="outline"
              aria-labelledby={`${labelId} ${valueId}`}
              className="h-11 justify-between rounded-xl border-input bg-card px-3 text-base font-normal md:text-sm dark:bg-card"
            />
          }
        >
          <span
            id={valueId}
            className="truncate"
          >
            {selectedOption?.label}
          </span>
          <ChevronDown className="size-4.5 text-muted-foreground" />
        </DropdownMenuTrigger>
        <DropdownMenuContent className="min-w-56">
          <SelectItems
            value={value}
            options={options}
            onSelect={onSelect}
          />
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
