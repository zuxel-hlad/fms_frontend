import type { JSX } from 'react';

import type { ExtraIngredient } from '@/entities/extra-ingredient';
import { TableCell, TableRow } from '@/shared/ui/table';

import { ExtraIngredientMenu } from './extra-ingredient-menu';

interface ExtraIngredientRowProps {
  extraIngredient: ExtraIngredient;
  onEdit: (extraIngredient: ExtraIngredient) => void;
  onDelete: (extraIngredient: ExtraIngredient) => void;
}

export function ExtraIngredientRow({ extraIngredient, onEdit, onDelete }: ExtraIngredientRowProps): JSX.Element {
  const { nameUa, nameEn, calories, price } = extraIngredient;

  return (
    <TableRow className="h-13 hover:bg-row-hover has-aria-expanded:bg-accent 2xl:h-12">
      <TableCell className="w-full py-0.5 pl-4 wrap-anywhere whitespace-normal">
        <span className="flex flex-wrap items-baseline gap-x-2">
          <b className="text-[15px] font-bold">{nameUa}</b>
          <span className="text-[13px] text-muted-foreground">{nameEn}</span>
        </span>
      </TableCell>
      <TableCell className="py-0.5 text-right text-subtle-foreground tabular-nums">{calories}</TableCell>
      <TableCell className="py-0.5 text-right font-bold tabular-nums">+{price} ₴</TableCell>
      <TableCell className="py-0.5 text-right">
        <ExtraIngredientMenu
          extraIngredient={extraIngredient}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      </TableCell>
    </TableRow>
  );
}
