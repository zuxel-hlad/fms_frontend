import {
  type Order,
  type OrderedPizzaValues,
  type OrderPizza,
  type OrderValues,
  PaymentType,
  PizzaCrust,
} from '@/entities/order/model/types';

export const NEW_PIZZA: OrderedPizzaValues = {
  pizzaId: 0,
  count: 1,
  extraIngredientsIds: [],
  crust: PizzaCrust.PLAIN,
};

export const NEW_ORDER: OrderValues = {
  username: '',
  primaryPhone: '',
  paymentType: PaymentType.CASH,
  comment: '',
  pizzas: [NEW_PIZZA],
};

const getCrust = ({ cheeseStuffedCrust, sausageStuffedCrust }: OrderPizza): PizzaCrust => {
  if (cheeseStuffedCrust) return PizzaCrust.CHEESE;

  return sausageStuffedCrust ? PizzaCrust.SAUSAGE : PizzaCrust.PLAIN;
};

export const getOrderValues = (order: Order, menuExtrasIds: number[]): OrderValues => {
  const { username, primaryPhone, paymentType, comment, pizzas } = order;

  const getPizzaValues = (pizza: OrderPizza): OrderedPizzaValues => ({
    pizzaId: pizza.pizzaId,
    count: pizza.count,
    extraIngredientsIds: pizza.extraIngredientsIds.filter((id) => menuExtrasIds.includes(id)).map(String),
    crust: getCrust(pizza),
  });

  return { username, primaryPhone, paymentType, comment, pizzas: pizzas.map(getPizzaValues) };
};

export const hasRemovedExtras = ({ pizzas }: Order, menuExtrasIds: number[]): boolean =>
  pizzas.some(({ extraIngredientsIds }) => extraIngredientsIds.some((id) => !menuExtrasIds.includes(id)));
