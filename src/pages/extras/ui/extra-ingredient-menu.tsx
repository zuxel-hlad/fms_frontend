import { Ellipsis, Pencil, Trash2 } from 'lucide-react';
import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import type { ExtraIngredient } from '@/entities/extra-ingredient';
import { IconButton } from '@/shared/kit';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/shared/ui/dropdown-menu';

const ITEM_CLASS_NAME = 'flex h-11 cursor-pointer gap-2.5 px-3 text-[15px]';

interface ExtraIngredientMenuProps {
  extraIngredient: ExtraIngredient;
  onEdit: (extraIngredient: ExtraIngredient) => void;
  onDelete: (extraIngredient: ExtraIngredient) => void;
}

export function ExtraIngredientMenu({ extraIngredient, onEdit, onDelete }: ExtraIngredientMenuProps): JSX.Element {
  const t = useTranslations();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <IconButton
            variant="ghost"
            aria-label={t('extraIngredient.actions', { ...extraIngredient })}
          />
        }
      >
        <Ellipsis />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-48"
      >
        <DropdownMenuItem
          className={ITEM_CLASS_NAME}
          onClick={() => onEdit(extraIngredient)}
        >
          <Pencil />
          {t('kit.edit')}
        </DropdownMenuItem>
        <DropdownMenuItem
          variant="destructive"
          className={ITEM_CLASS_NAME}
          onClick={() => onDelete(extraIngredient)}
        >
          <Trash2 />
          {t('kit.delete')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
