import { paidOrder, pendingOrder } from '@tests/order/fixtures';

import { isBonusRevoked, isPaymentConfirmed, type Order, OrderStatus, PaymentType } from '@/entities/order';
import { isBonusGranted } from '@/entities/order/lib/order-bonuses';

const { PENDING, PAID, DONE, CANCELED } = OrderStatus;

test.each([
  [PENDING, PAID, true],
  [PENDING, DONE, true],
  [CANCELED, PAID, true],
  [PAID, DONE, false],
  [DONE, PAID, false],
  [PENDING, CANCELED, false],
  [PAID, CANCELED, false],
])('knows whether %s -> %s confirms the payment', (from, status, isConfirmed) => {
  expect(isPaymentConfirmed({ order: { ...pendingOrder, status: from }, status })).toBe(isConfirmed);
});

test.each<[string, Partial<Order>, OrderStatus, boolean]>([
  ['a paid order is canceled', {}, CANCELED, true],
  ['a done order is pending again', { status: DONE }, PENDING, true],
  ['a paid order is done', {}, DONE, false],
  ['a pending order is canceled', { status: PENDING }, CANCELED, false],
  ['a cash order is canceled', { paymentType: PaymentType.CASH }, CANCELED, false],
  ['an order of a guest is canceled', { userId: null }, CANCELED, false],
])('knows whether the bonuses are revoked when %s', (_, changes, status, isRevoked) => {
  expect(isBonusRevoked({ order: { ...paidOrder, ...changes }, status })).toBe(isRevoked);
});

test.each([
  [PAID, PaymentType.ONLINE, PaymentType.CASH, false, true],
  [DONE, PaymentType.CASH, PaymentType.ONLINE, true, false],
  [PAID, PaymentType.CASH, PaymentType.WAITING, false, false],
  [PENDING, PaymentType.CASH, PaymentType.ONLINE, false, false],
])(
  'knows what a %s order does to the bonuses when %s becomes %s',
  (status, from, paymentType, isGranted, isRevoked) => {
    const change = { order: { ...paidOrder, status, paymentType: from }, status, paymentType };

    expect(isBonusGranted(change)).toBe(isGranted);
    expect(isBonusRevoked(change)).toBe(isRevoked);
  },
);
