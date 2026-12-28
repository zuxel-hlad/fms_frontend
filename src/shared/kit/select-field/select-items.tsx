import type { JSX } from 'react';

import { DropdownMenuRadioGroup, DropdownMenuRadioItem } from '@/shared/ui/dropdown-menu';

export interface SelectOption<Value extends string> {
  value: Value;
  label: string;
}

interface SelectItemsProps<Value extends string> {
  value: Value;
  options: SelectOption<Value>[];
  label?: string;
  className?: string;
  isDisabled?: boolean;
  onSelect: (value: Value) => void;
}

export function SelectItems<Value extends string>({
  value,
  options,
  label,
  className,
  isDisabled = false,
  onSelect,
}: SelectItemsProps<Value>): JSX.Element {
  return (
    <DropdownMenuRadioGroup
      aria-label={label}
      value={value}
      disabled={isDisabled}
      onValueChange={onSelect}
      className={className}
    >
      {options.map((option) => (
        <DropdownMenuRadioItem
          key={option.value}
          closeOnClick
          value={option.value}
          className="h-11 cursor-pointer pl-3 text-[15px]"
        >
          {option.label}
        </DropdownMenuRadioItem>
      ))}
    </DropdownMenuRadioGroup>
  );
}
