import { act, renderHook } from '@testing-library/react';
import { pendingOrder } from '@tests/order/fixtures';

import { PaymentType, useOrderPaymentForm } from '@/entities/order';

test('confirms the payment type of the order', async () => {
  const onConfirm = vi.fn<(paymentType: PaymentType) => void>();
  const { result } = renderHook(() => useOrderPaymentForm(pendingOrder, onConfirm));

  expect(result.current.paymentTypes).toEqual([PaymentType.CASH, PaymentType.ONLINE]);
  expect(result.current.isPaymentChosen).toBe(true);
  await act(() => result.current.onSubmit());

  expect(onConfirm).toHaveBeenCalledExactlyOnceWith(PaymentType.CASH);
});

test.each([
  [5, true],
  [null, false],
])('expects bonuses for an online order of the client %s: %s', (userId, isExpected) => {
  const order = { ...pendingOrder, paymentType: PaymentType.ONLINE, userId };
  const { result } = renderHook(() => useOrderPaymentForm(order, vi.fn()));

  expect(result.current.isBonusExpected).toBe(isExpected);
});
