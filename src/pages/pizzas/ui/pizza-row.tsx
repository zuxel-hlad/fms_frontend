import type { JSX } from 'react';
import { useFormatter, useTranslations } from 'use-intl';

import type { Pizza } from '@/entities/pizza';
import { TableCell, TableRow } from '@/shared/ui/table';

import { PizzaMenu } from './pizza-menu';
import { PizzaPhoto } from './pizza-photo';

const NUMBER_CELL_CLASS_NAME = 'hidden text-right tabular-nums md:table-cell';

interface PizzaRowProps {
  pizza: Pizza;
  onEdit: (pizza: Pizza) => void;
  onDelete: (pizza: Pizza) => void;
}

export function PizzaRow({ pizza, onEdit, onDelete }: PizzaRowProps): JSX.Element {
  const t = useTranslations<'pizza'>('pizza');
  const format = useFormatter();
  const { imgUrl, nameUa, nameEn, ingredients, calories, price, favoritesCount } = pizza;

  const composition = ingredients
    .map((ingredient) => t('ingredientName', { nameUa: ingredient.nameUa, nameEn: ingredient.nameEn }))
    .join(', ');

  return (
    <TableRow className="h-18 hover:bg-row-hover has-aria-expanded:bg-accent">
      <TableCell className="w-full py-2.5 pl-4 wrap-anywhere whitespace-normal xl:w-auto">
        <div className="flex items-center gap-3 xl:w-64">
          <PizzaPhoto imgUrl={imgUrl} />
          <div className="flex min-w-0 flex-col gap-0.5">
            <b className="text-[15px] font-bold">{nameUa}</b>
            <span className="text-[13px] text-muted-foreground">{nameEn}</span>
            <span className="text-[13px] text-subtle-foreground md:hidden">
              {t('summary', { price, calories, likes: favoritesCount })}
            </span>
          </div>
        </div>
      </TableCell>
      <TableCell
        title={composition}
        className="hidden w-full max-w-0 truncate text-[13px] text-subtle-foreground xl:table-cell"
      >
        {composition}
      </TableCell>
      <TableCell className={`${NUMBER_CELL_CLASS_NAME} text-subtle-foreground`}>{format.number(calories)}</TableCell>
      <TableCell className={`${NUMBER_CELL_CLASS_NAME} text-subtle-foreground`}>
        {format.number(favoritesCount)}
      </TableCell>
      <TableCell className={`${NUMBER_CELL_CLASS_NAME} font-bold`}>{format.number(price)} ₴</TableCell>
      <TableCell className="text-right">
        <PizzaMenu
          pizza={pizza}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      </TableCell>
    </TableRow>
  );
}
