import type { Client } from '@/entities/client';
import type { PagedData } from '@/shared/api';

export const olena: Client = {
  id: 5,
  username: 'Олена',
  email: 'olena@hotbox.test',
  phone: '+380671234567',
  bonuses: 1250,
};

export const andrii: Client = {
  id: 6,
  username: 'Андрій',
  email: 'andrii@hotbox.test',
  phone: '',
  bonuses: 0,
};

export const indebtedClient: Client = { ...olena, bonuses: -50 };

export const createPagedClients = (content: Client[], page = 1, totalElements = content.length): PagedData<Client> => {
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
