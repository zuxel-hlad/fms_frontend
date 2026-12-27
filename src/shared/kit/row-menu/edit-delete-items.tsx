import { Pencil, Trash2 } from 'lucide-react';
import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { DropdownMenuItem } from '@/shared/ui/dropdown-menu';

interface EditDeleteItemsProps {
  onEdit: () => void;
  onDelete: () => void;
}

export function EditDeleteItems({ onEdit, onDelete }: EditDeleteItemsProps): JSX.Element {
  const t = useTranslations<'kit'>('kit');

  return (
    <>
      <DropdownMenuItem onClick={onEdit}>
        <Pencil />
        {t('edit')}
      </DropdownMenuItem>
      <DropdownMenuItem
        variant="destructive"
        onClick={onDelete}
      >
        <Trash2 />
        {t('delete')}
      </DropdownMenuItem>
    </>
  );
}
