import { paidOrder } from '@tests/order/fixtures';

import { PizzaCrust } from '@/entities/order';
import { getOrderValues } from '@/entities/order/lib/order-values';

test('turns an order into form values without extras that left the menu', () => {
  const [plain, cheese] = paidOrder.pizzas;
  const sausage = { ...plain, sausageStuffedCrust: true, extraIngredientsIds: [3, 9] };

  expect(getOrderValues({ ...paidOrder, comment: 'Тест', pizzas: [plain, cheese, sausage] }, [3])).toEqual({
    username: paidOrder.username,
    primaryPhone: paidOrder.primaryPhone,
    paymentType: paidOrder.paymentType,
    comment: 'Тест',
    pizzas: [
      { pizzaId: 1, count: 2, extraIngredientsIds: [], crust: PizzaCrust.PLAIN },
      { pizzaId: 2, count: 1, extraIngredientsIds: ['3'], crust: PizzaCrust.CHEESE },
      { pizzaId: 1, count: 2, extraIngredientsIds: ['3'], crust: PizzaCrust.SAUSAGE },
    ],
  });
});
