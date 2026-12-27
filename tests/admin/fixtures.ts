import { admin } from '@tests/session';

import type { Admin } from '@/entities/admin';
import type { PagedData } from '@/shared/api';

export const olena: Admin = {
  ...admin,
  id: 2,
  email: 'olena@hotbox.test',
  firstName: 'Олена',
  lastName: 'Коваль',
  phone: '+380671234567',
};

export const createPagedAdmins = (content: Admin[], page = 1, totalElements = content.length): PagedData<Admin> => {
  const totalPages = Math.ceil(totalElements / 8);

  return {
    content,
    pageNumber: page,
    pageSize: 8,
    totalPages,
    totalElements,
    prevPage: page > 1,
    nextPage: page < totalPages,
  };
};
