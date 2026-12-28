import { type Order, OrderStatus, PaymentType } from '@/entities/order';
import type { PagedData } from '@/shared/api';

export const paidOrder: Order = {
  id: 10428,
  status: OrderStatus.PAID,
  paymentType: PaymentType.ONLINE,
  pizzas: [
    { pizzaId: 1, count: 2, extraIngredientsIds: [], cheeseStuffedCrust: false, sausageStuffedCrust: false },
    { pizzaId: 2, count: 1, extraIngredientsIds: [3], cheeseStuffedCrust: true, sausageStuffedCrust: false },
  ],
  primaryPhone: '+380671234567',
  username: 'Олена Коваль',
  comment: '',
  price: 1702,
  createdAt: new Date(2026, 9, 10, 14, 32).toISOString(),
  updatedAt: new Date(2026, 9, 10, 14, 32).toISOString(),
  userId: 5,
  adminId: null,
};

export const pendingOrder: Order = {
  ...paidOrder,
  id: 10427,
  status: OrderStatus.PENDING,
  paymentType: PaymentType.CASH,
  username: 'Андрій',
  primaryPhone: '+380935551234',
};

export const createPagedOrders = (content: Order[], page = 1, totalElements = content.length): PagedData<Order> => {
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
