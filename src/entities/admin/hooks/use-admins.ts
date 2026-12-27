import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { getAdmins } from '@/entities/admin/api/admin-api';
import type { Admin, AdminListParams } from '@/entities/admin/model/types';
import type { PagedData } from '@/shared/api';

export const ADMINS_QUERY_KEY = 'admins';

interface AdminsState {
  pagedAdmins: PagedData<Admin> | undefined;
  isAdminsFailed: boolean;
  isPreviousAdminsShown: boolean;
  adminsQueryKey: string;
  reloadAdmins: () => void;
}

export function useAdmins(params: AdminListParams): AdminsState {
  const {
    data: pagedAdmins,
    isLoadingError: isAdminsFailed,
    isPlaceholderData: isPreviousAdminsShown,
    refetch,
  } = useQuery<PagedData<Admin>>({
    queryKey: [ADMINS_QUERY_KEY, params],
    queryFn: () => getAdmins(params),
    placeholderData: keepPreviousData,
  });

  const adminsQueryKey = ADMINS_QUERY_KEY;

  const reloadAdmins = (): void => void refetch();

  return { pagedAdmins, isAdminsFailed, isPreviousAdminsShown, adminsQueryKey, reloadAdmins };
}
