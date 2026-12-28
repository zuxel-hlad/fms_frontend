import { type JSX, useState } from 'react';
import { useTranslations } from 'use-intl';

import { type Client, useClients } from '@/entities/client';
import { PAGE_SIZE } from '@/shared/config';
import { ComboboxField } from '@/shared/kit';
import { normalizeSearch } from '@/shared/lib/normalize-search';
import { useDelayedValue } from '@/shared/lib/use-delayed-value';

const getContacts = ({ email, phone }: Client): string => [phone, email].filter(Boolean).join(' · ');

interface OrderClientFieldProps {
  isDisabled: boolean;
  onSelect: (client: Client | null) => void;
}

export function OrderClientField({ isDisabled, onSelect }: OrderClientFieldProps): JSX.Element {
  const t = useTranslations();
  const [client, setClient] = useState<Client | null>(null);
  const [search, setSearch] = useState<string>('');
  const { delayedValue: delayedSearch } = useDelayedValue(search);
  const { pagedClients, isClientsFailed, isPreviousClientsShown } = useClients({
    search: normalizeSearch(delayedSearch) || undefined,
    page: 1,
    pageSize: PAGE_SIZE,
  });

  const isSearching = !pagedClients || isPreviousClientsShown || search !== delayedSearch;
  const missingText = isSearching ? t('kit.loading') : t('client.nothingFound');
  const emptyText = isClientsFailed ? t('client.loadFailed') : missingText;

  const selectClient = (selectedClient: Client | null): void => {
    setClient(selectedClient);
    onSelect(selectedClient);
  };

  return (
    <ComboboxField<Client>
      label={t('order.client')}
      placeholder={t('order.clientHint')}
      emptyText={emptyText}
      value={client}
      items={pagedClients?.content ?? []}
      isDisabled={isDisabled}
      getItemLabel={({ username }) => username}
      getItemDetails={getContacts}
      onSearch={setSearch}
      onSelect={selectClient}
    />
  );
}
