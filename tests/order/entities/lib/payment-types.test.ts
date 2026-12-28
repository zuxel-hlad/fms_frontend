import { paidOrder, pendingOrder } from '@tests/order/fixtures';

import { OrderStatus, PaymentType } from '@/entities/order';
import { getPaymentTypes, getReceivedPaymentTypes } from '@/entities/order/lib/payment-types';

const { CASH, ONLINE, WAITING, BONUS } = PaymentType;

test('does not offer bonuses for an order without them', () => {
  expect(getPaymentTypes()).toEqual([CASH, ONLINE, WAITING]);
  expect(getPaymentTypes(paidOrder)).toEqual([CASH, ONLINE, WAITING]);
});

test('keeps the payment type once the bonuses are spent', () => {
  expect(getPaymentTypes({ ...pendingOrder, paymentType: BONUS })).toEqual(expect.arrayContaining([CASH, BONUS]));
  expect(getPaymentTypes({ ...paidOrder, paymentType: BONUS })).toEqual([BONUS]);
});

test('lets a canceled bonus order be paid another way', () => {
  const canceledOrder = { ...paidOrder, status: OrderStatus.CANCELED, paymentType: BONUS };

  expect(getReceivedPaymentTypes(canceledOrder)).toEqual([ONLINE, CASH, BONUS]);
});
