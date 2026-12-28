import { type Order, OrderStatus, type OrderStatusChange, PaymentType } from '@/entities/order/model/types';

const PAID_STATUSES = [OrderStatus.PAID, OrderStatus.DONE];

export const isPaid = (status: OrderStatus): boolean => PAID_STATUSES.includes(status);

export const isBonusEarned = ({ userId }: Order, paymentType: PaymentType): boolean =>
  userId !== null && paymentType === PaymentType.ONLINE;

export const isPaymentConfirmed = ({ order, status }: OrderStatusChange): boolean =>
  !isPaid(order.status) && isPaid(status);

const hasBonuses = (order: Order, status: OrderStatus, paymentType: PaymentType): boolean =>
  isPaid(status) && isBonusEarned(order, paymentType);

export const isBonusGranted = ({ order, status, paymentType = order.paymentType }: OrderStatusChange): boolean =>
  !hasBonuses(order, order.status, order.paymentType) && hasBonuses(order, status, paymentType);

export const isBonusRevoked = ({ order, status, paymentType = order.paymentType }: OrderStatusChange): boolean =>
  hasBonuses(order, order.status, order.paymentType) && !hasBonuses(order, status, paymentType);
