import type { Pizza } from '@/entities/pizza';
import type { PagedData } from '@/shared/api';

export const pepperoni: Pizza = {
  id: 1,
  imgUrl: 'https://cdn.hotbox.test/pepperoni.png',
  nameUa: 'Пепероні',
  nameEn: 'Pepperoni',
  ingredients: [
    { id: 11, nameUa: 'Томатний соус', nameEn: 'Tomato sauce' },
    { id: 12, nameUa: 'Моцарела', nameEn: 'Mozzarella' },
  ],
  calories: 1040,
  price: 229,
  favoritesCount: 512,
};

export const diablo: Pizza = {
  ...pepperoni,
  id: 2,
  imgUrl: '',
  nameUa: 'Діабло',
  nameEn: 'Diablo',
};

export const createPagedPizzas = (content: Pizza[], page = 1, totalElements = content.length): PagedData<Pizza> => {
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
