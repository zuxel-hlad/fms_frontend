import { ChevronDown } from 'lucide-react';
import { type JSX, useId } from 'react';
import { useTranslations } from 'use-intl';

import { PizzaSort, usePizzaFilters } from '@/entities/pizza';
import { ActionButton } from '@/shared/kit';
import { cn } from '@/shared/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu';

const SORT_LABEL_KEYS = {
  [PizzaSort.NEWEST]: 'newest',
  [PizzaSort.PRICE_ASC]: 'priceAsc',
  [PizzaSort.PRICE_DESC]: 'priceDesc',
  [PizzaSort.CALORIES_ASC]: 'caloriesAsc',
  [PizzaSort.CALORIES_DESC]: 'caloriesDesc',
  [PizzaSort.LIKES_ASC]: 'likesAsc',
  [PizzaSort.LIKES_DESC]: 'likesDesc',
} as const;

interface PizzaSortMenuProps {
  className?: string;
}

export function PizzaSortMenu({ className }: PizzaSortMenuProps): JSX.Element {
  const t = useTranslations<'pizza'>('pizza');
  const id = useId();
  const { filters, changeFilter } = usePizzaFilters();

  const labelId = `${id}-label`;
  const valueId = `${id}-value`;

  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      <span
        id={labelId}
        className="text-xs font-semibold text-subtle-foreground"
      >
        {t('sort')}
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
            {t(SORT_LABEL_KEYS[filters.sort])}
          </span>
          <ChevronDown className="size-4.5 text-muted-foreground" />
        </DropdownMenuTrigger>
        <DropdownMenuContent className="min-w-56">
          <DropdownMenuRadioGroup
            value={filters.sort}
            onValueChange={(sort: PizzaSort) => changeFilter('sort', sort)}
          >
            {Object.values(PizzaSort).map((sort) => (
              <DropdownMenuRadioItem
                key={sort}
                closeOnClick
                value={sort}
                className="h-11 cursor-pointer pl-3 text-[15px]"
              >
                {t(SORT_LABEL_KEYS[sort])}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
