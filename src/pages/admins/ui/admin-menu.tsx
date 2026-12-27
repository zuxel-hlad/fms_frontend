import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import type { Admin } from '@/entities/admin';
import { ProfileMenuItem } from '@/features/user';
import { EditDeleteItems, RowMenu } from '@/shared/kit';

interface AdminMenuProps {
  admin: Admin;
  isCurrentUser: boolean;
  onEdit: (admin: Admin) => void;
  onDelete: (admin: Admin) => void;
}

export function AdminMenu({ admin, isCurrentUser, onEdit, onDelete }: AdminMenuProps): JSX.Element {
  const t = useTranslations<'admin'>('admin');

  return (
    <RowMenu label={t('actions', { ...admin })}>
      {isCurrentUser ? (
        <ProfileMenuItem />
      ) : (
        <EditDeleteItems
          onEdit={() => onEdit(admin)}
          onDelete={() => onDelete(admin)}
        />
      )}
    </RowMenu>
  );
}
