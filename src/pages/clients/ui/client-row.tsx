import { Pencil } from 'lucide-react';
import type { JSX } from 'react';
import { useFormatter, useTranslations } from 'use-intl';

import type { Client } from '@/entities/client';
import { IconButton } from '@/shared/kit';
import { TableCell, TableRow } from '@/shared/ui/table';

const LINK_CLASS_NAME = 'text-subtle-foreground hover:text-foreground hover:underline';

interface ClientRowProps {
  client: Client;
  onEdit: (client: Client) => void;
}

export function ClientRow({ client, onEdit }: ClientRowProps): JSX.Element {
  const t = useTranslations<'client'>('client');
  const format = useFormatter();
  const { username, email, phone, bonuses } = client;

  const emailLink = (
    <a
      href={`mailto:${email}`}
      className={LINK_CLASS_NAME}
    >
      {email}
    </a>
  );

  const phoneLink = phone && (
    <a
      href={`tel:${phone}`}
      className={LINK_CLASS_NAME}
    >
      {phone}
    </a>
  );

  return (
    <TableRow className="h-16 hover:bg-row-hover">
      <TableCell className="py-2.5 pl-4 wrap-anywhere whitespace-normal">
        <b className="text-[15px] font-bold">{username}</b>
        <span className="mt-0.5 flex flex-col items-start gap-0.5 md:hidden">
          {emailLink}
          {phoneLink}
          <span className="text-subtle-foreground">{t('bonusCount', { count: bonuses })}</span>
        </span>
      </TableCell>
      <TableCell className="hidden wrap-anywhere whitespace-normal md:table-cell">{emailLink}</TableCell>
      <TableCell className="hidden tabular-nums md:table-cell">{phoneLink}</TableCell>
      <TableCell className="hidden text-right font-bold tabular-nums md:table-cell">{format.number(bonuses)}</TableCell>
      <TableCell className="text-right">
        <IconButton
          variant="ghost"
          aria-label={t('edit', { username })}
          onClick={() => onEdit(client)}
        >
          <Pencil />
        </IconButton>
      </TableCell>
    </TableRow>
  );
}
