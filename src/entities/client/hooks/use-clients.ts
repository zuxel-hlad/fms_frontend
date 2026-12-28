import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { getClients } from '@/entities/client/api/client-api';
import type { Client, ClientListParams } from '@/entities/client/model/types';
import type { PagedData } from '@/shared/api';

export const CLIENTS_QUERY_KEY = 'clients';

interface ClientsState {
  pagedClients: PagedData<Client> | undefined;
  isClientsFailed: boolean;
  isPreviousClientsShown: boolean;
  clientsQueryKey: string;
  reloadClients: () => void;
}

export function useClients(params: ClientListParams): ClientsState {
  const {
    data: pagedClients,
    isLoadingError: isClientsFailed,
    isPlaceholderData: isPreviousClientsShown,
    refetch,
  } = useQuery<PagedData<Client>>({
    queryKey: [CLIENTS_QUERY_KEY, params],
    queryFn: () => getClients(params),
    placeholderData: keepPreviousData,
  });

  const clientsQueryKey = CLIENTS_QUERY_KEY;

  const reloadClients = (): void => void refetch();

  return { pagedClients, isClientsFailed, isPreviousClientsShown, clientsQueryKey, reloadClients };
}
