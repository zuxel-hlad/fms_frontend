import type { z } from 'zod';

import type { orderSchema } from '@/entities/order/model/schema';

export enum OrderStatus {
  PENDING = 'PENDING',
  PAID = 'PAID',
  DONE = 'DONE',
  CANCELED = 'CANCELED',
}

export enum PaymentType {
  ONLINE = 'ONLINE_PAYMENT',
  CASH = 'CASH_PAYMENT',
  BONUS = 'BONUS_PAYMENT',
  WAITING = 'WAIT_FOR_PAYMENT',
}

export enum PizzaCrust {
  PLAIN = 'PLAIN',
  CHEESE = 'CHEESE',
  SAUSAGE = 'SAUSAGE',
}

export type OrderValues = z.infer<typeof orderSchema>;

export type OrderedPizzaValues = OrderValues['pizzas'][number];

export type OrderPaymentValues = Pick<OrderValues, 'paymentType'>;

export interface OrderedPizzaRow {
  key: string;
  pizzaError?: string;
  countError?: string;
}

export interface OrderClient {
  id: number;
  username: string;
  phone: string;
}

export type OrderErrorKey =
  'form.firstNameRequired' | 'form.phoneInvalid' | 'form.positiveInteger' | 'order.pizzaRequired';

export interface OrderPizza {
  pizzaId: number;
  count: number;
  extraIngredientsIds: number[];
  cheeseStuffedCrust: boolean;
  sausageStuffedCrust: boolean;
}

export interface Order {
  id: number;
  status: OrderStatus;
  paymentType: PaymentType;
  pizzas: OrderPizza[];
  primaryPhone: string;
  username: string;
  comment: string;
  price: number;
  createdAt: string;
  updatedAt: string;
  userId: number | null;
  adminId: number | null;
}

export interface OrderRequest extends Omit<OrderValues, 'pizzas'> {
  status: OrderStatus;
  pizzas: OrderPizza[];
}

export interface OrderChanges extends Partial<OrderRequest> {
  expectedUpdatedAt?: string;
}

export interface OrderStatusChange {
  order: Order;
  status: OrderStatus;
  paymentType?: PaymentType;
}

export interface OrderFilters {
  search: string;
  orderId: string;
  status: OrderStatus | '';
  paymentType: PaymentType | '';
  dateFrom: string;
  dateTo: string;
}

export interface OrderFilterParams {
  search?: string;
  orderId?: string;
  status?: OrderStatus;
  paymentType?: PaymentType;
  dateFrom?: string;
  dateTo?: string;
}

export interface OrderListParams extends OrderFilterParams {
  page: number;
  pageSize: number;
}
