import { X } from 'lucide-react';
import type { JSX, KeyboardEvent, Ref } from 'react';
import { useTranslations } from 'use-intl';

import { FormField } from '@/shared/kit/form-field';
import { IconButton } from '@/shared/kit/icon-button';
import {
  Combobox,
  ComboboxClear,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@/shared/ui/combobox';

interface ComboboxFieldProps<Item extends { id: number }> {
  ref?: Ref<HTMLInputElement>;
  label: string;
  placeholder: string;
  emptyText: string;
  value: Item | null;
  items: Item[];
  isDisabled: boolean;
  error?: string;
  getItemLabel: (item: Item) => string;
  getItemDetails?: (item: Item) => string;
  onSearch?: (search: string) => void;
  onSelect: (item: Item | null) => void;
}

const preventSubmit = (event: KeyboardEvent): void => {
  if (event.key === 'Enter') {
    event.preventDefault();
  }
};

export function ComboboxField<Item extends { id: number }>({
  ref,
  label,
  placeholder,
  emptyText,
  value,
  items,
  isDisabled,
  error,
  getItemLabel,
  getItemDetails,
  onSearch,
  onSelect,
}: ComboboxFieldProps<Item>): JSX.Element {
  const t = useTranslations<'kit'>('kit');

  return (
    <Combobox<Item>
      value={value}
      items={items}
      disabled={isDisabled}
      filter={onSearch ? null : undefined}
      itemToStringLabel={getItemLabel}
      isItemEqualToValue={(item, selectedItem) => item.id === selectedItem.id}
      onValueChange={onSelect}
      onInputValueChange={(text, { reason }) => onSearch?.(reason === 'input-change' ? text : '')}
    >
      <ComboboxInput
        ref={ref}
        placeholder={placeholder}
        onKeyDown={preventSubmit}
        render={
          <FormField
            label={label}
            error={error}
            trailing={
              <ComboboxClear
                render={
                  <IconButton
                    variant="ghost"
                    size="sm"
                    aria-label={t('clearField', { label })}
                    className="rounded-xl text-muted-foreground"
                  />
                }
              >
                <X />
              </ComboboxClear>
            }
          />
        }
      />
      <ComboboxContent>
        <ComboboxEmpty>{emptyText}</ComboboxEmpty>
        <ComboboxList>
          {(item: Item) => (
            <ComboboxItem
              key={item.id}
              value={item}
              className="min-h-11 cursor-pointer pl-3 text-[15px]"
            >
              <span className="flex min-w-0 flex-col wrap-anywhere">
                {getItemLabel(item)}
                {getItemDetails && <span className="text-[13px] text-muted-foreground">{getItemDetails(item)}</span>}
              </span>
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
