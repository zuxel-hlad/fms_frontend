import { paidOrder } from '@tests/order/fixtures';

import { PaymentType, PizzaCrust } from '@/entities/order';
import { getOrderChanges, getOrderRequest } from '@/entities/order/lib/order-request';
import { getOrderValues } from '@/entities/order/lib/order-values';

test('turns the form into a new order with at most one stuffed crust per pizza', () => {
  const getPizza = (crust: PizzaCrust): object => ({ pizzaId: 1, count: 2, extraIngredientsIds: ['3', '4'], crust });

  const request = getOrderRequest({
    userId: 5,
    username: 'Олена',
    primaryPhone: '+380671234567',
    paymentType: PaymentType.CASH,
    comment: '',
    pizzas: [PizzaCrust.PLAIN, PizzaCrust.CHEESE, PizzaCrust.SAUSAGE].map(getPizza),
  } as Parameters<typeof getOrderRequest>[0]);

  const pizza = { pizzaId: 1, count: 2, extraIngredientsIds: [3, 4] };
  expect(request).toEqual({
    status: 'PENDING',
    userId: 5,
    username: 'Олена',
    primaryPhone: '+380671234567',
    paymentType: 'CASH_PAYMENT',
    comment: '',
    pizzas: [
      { ...pizza, cheeseStuffedCrust: false, sausageStuffedCrust: false },
      { ...pizza, cheeseStuffedCrust: true, sausageStuffedCrust: false },
      { ...pizza, cheeseStuffedCrust: false, sausageStuffedCrust: true },
    ],
  });
});

test('keeps only what was changed, with the date of the opened order, and ignores the order of extras', () => {
  const [first, second] = paidOrder.pizzas;
  const order = { ...paidOrder, pizzas: [first, { ...second, extraIngredientsIds: [4, 3] }] };
  const initialValues = getOrderValues(order, [3, 4]);
  const pizzas = initialValues.pizzas.map((pizza) => ({
    ...pizza,
    extraIngredientsIds: pizza.extraIngredientsIds.toSorted(),
  }));
  const { updatedAt } = order;

  expect(getOrderChanges(initialValues, { ...initialValues, pizzas }, updatedAt)).toBeUndefined();
  expect(getOrderChanges(initialValues, { ...initialValues, comment: 'Без цибулі', pizzas }, updatedAt)).toEqual({
    comment: 'Без цибулі',
    expectedUpdatedAt: updatedAt,
  });
  expect(getOrderChanges(initialValues, { ...initialValues, pizzas: [pizzas[1]] }, updatedAt)).toEqual({
    pizzas: [{ ...second, extraIngredientsIds: [3, 4] }],
    expectedUpdatedAt: updatedAt,
  });
});
