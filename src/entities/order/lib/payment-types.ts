import { type Order, OrderStatus, PaymentType } from '@/entities/order/model/types';

const NEW_ORDER_PAYMENT_TYPES = [PaymentType.CASH, PaymentType.ONLINE, PaymentType.WAITING];

export const getPaymentTypes = (order?: Order): PaymentType[] => {
  if (order?.paymentType !== PaymentType.BONUS) return NEW_ORDER_PAYMENT_TYPES;

  return order.status === OrderStatus.PENDING ? Object.values(PaymentType) : [PaymentType.BONUS];
};
