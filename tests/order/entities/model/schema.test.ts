import { PaymentType, PizzaCrust } from '@/entities/order';
import { orderSchema } from '@/entities/order/model/schema';

const pizza = { pizzaId: 1, count: 1, extraIngredientsIds: [], crust: PizzaCrust.PLAIN };

const order = {
  username: 'Олена',
  primaryPhone: '+380 67 123-45-67',
  paymentType: PaymentType.CASH,
  comment: '',
  pizzas: [pizza],
};

test.each([
  [{ username: ' ' }, 'form.firstNameRequired'],
  [{ primaryPhone: '' }, 'form.phoneRequired'],
  [{ primaryPhone: '067' }, 'form.phoneInvalid'],
  [{ pizzas: [{ ...pizza, pizzaId: 0 }] }, 'order.pizzaRequired'],
  [{ pizzas: [{ ...pizza, count: 0 }] }, 'form.positiveInteger'],
  [{ pizzas: [{ ...pizza, count: NaN }] }, 'form.positiveInteger'],
])('rejects %o', (changes, error) => {
  const { error: failure } = orderSchema.safeParse({ ...order, ...changes });

  expect(failure?.issues.map(({ message }) => message)).toEqual([error]);
});

test('accepts an order of a guest and cleans the phone', () => {
  expect(orderSchema.parse(order).primaryPhone).toBe('+380671234567');
});

test.each([
  [
    ['1', '2'],
    ['1', '2'],
  ],
  ['1', ['1']],
  [false, []],
])('turns the checked extras %o into a list', (checked, list) => {
  const { pizzas } = orderSchema.parse({ ...order, pizzas: [{ ...pizza, extraIngredientsIds: checked }] });

  expect(pizzas[0].extraIngredientsIds).toEqual(list);
});
