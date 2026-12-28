import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import type { Admin } from '@/entities/admin';
import { getInitials } from '@/entities/user';
import { TableCell, TableRow } from '@/shared/ui/table';

import { AdminMenu } from './admin-menu';

const LINK_CLASS_NAME = 'text-subtle-foreground hover:text-foreground hover:underline';

interface AdminRowProps {
  admin: Admin;
  isCurrentUser: boolean;
  onEdit: (admin: Admin) => void;
  onDelete: (admin: Admin) => void;
}

export function AdminRow({ admin, isCurrentUser, onEdit, onDelete }: AdminRowProps): JSX.Element {
  const t = useTranslations<'admin'>('admin');
  const { firstName, lastName, email, phone } = admin;

  const emailLink = (
    <a
      href={`mailto:${email}`}
      className={LINK_CLASS_NAME}
    >
      {email}
    </a>
  );

  const phoneLink = (
    <a
      href={`tel:${phone}`}
      className={LINK_CLASS_NAME}
    >
      {phone}
    </a>
  );

  return (
    <TableRow className="h-16 hover:bg-row-hover has-aria-expanded:bg-accent">
      <TableCell className="py-2.5 pl-4 wrap-anywhere whitespace-normal">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-info-soft text-[13px] font-bold text-info"
          >
            {getInitials(admin)}
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <b className="text-[15px] font-bold">
                {firstName} {lastName}
              </b>
              {isCurrentUser && (
                <span className="rounded-full bg-info-soft px-2 py-0.5 text-xs font-bold text-info">{t('you')}</span>
              )}
            </span>
            <span className="flex flex-col items-start gap-0.5 md:hidden">
              {emailLink}
              {phoneLink}
            </span>
          </div>
        </div>
      </TableCell>
      <TableCell className="hidden wrap-anywhere whitespace-normal md:table-cell">{emailLink}</TableCell>
      <TableCell className="hidden tabular-nums md:table-cell">{phoneLink}</TableCell>
      <TableCell className="text-right">
        <AdminMenu
          admin={admin}
          isCurrentUser={isCurrentUser}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      </TableCell>
    </TableRow>
  );
}
