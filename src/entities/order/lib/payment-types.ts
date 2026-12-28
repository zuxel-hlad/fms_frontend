import { isPaid } from '@/entities/order/lib/order-bonuses';
import { type Order, PaymentType } from '@/entities/order/model/types';

const NEW_ORDER_PAYMENT_TYPES = [PaymentType.CASH, PaymentType.ONLINE, PaymentType.WAITING];

export const getPaymentTypes = (order?: Order): PaymentType[] => {
  if (order?.paymentType !== PaymentType.BONUS) return NEW_ORDER_PAYMENT_TYPES;

  return isPaid(order.status) ? [PaymentType.BONUS] : Object.values(PaymentType);
};

export const getReceivedPaymentTypes = (order: Order): PaymentType[] =>
  getPaymentTypes(order).filter((type) => type !== PaymentType.WAITING);
