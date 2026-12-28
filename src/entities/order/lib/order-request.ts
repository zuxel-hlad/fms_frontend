import {
  type OrderChanges,
  type OrderedPizzaValues,
  type OrderPizza,
  type OrderRequest,
  OrderStatus,
  type OrderValues,
  PizzaCrust,
} from '@/entities/order/model/types';

const getOrderPizza = ({ pizzaId, count, extraIngredientsIds, crust }: OrderedPizzaValues): OrderPizza => ({
  pizzaId,
  count,
  extraIngredientsIds: extraIngredientsIds.map(Number).sort((first, second) => first - second),
  cheeseStuffedCrust: crust === PizzaCrust.CHEESE,
  sausageStuffedCrust: crust === PizzaCrust.SAUSAGE,
});

export const getOrderRequest = ({ pizzas, ...details }: OrderValues): OrderRequest => ({
  ...details,
  status: OrderStatus.PENDING,
  pizzas: pizzas.map(getOrderPizza),
});

export const getOrderChanges = (
  initialValues: OrderValues,
  values: OrderValues,
  expectedUpdatedAt: string,
): OrderChanges | undefined => {
  const initialRequest = getOrderRequest(initialValues);
  const isChanged = ([name, value]: [string, unknown]): boolean =>
    JSON.stringify(value) !== JSON.stringify(initialRequest[name as keyof OrderRequest]);

  const changes = Object.entries(getOrderRequest(values)).filter(isChanged);

  return changes.length > 0 ? { ...Object.fromEntries(changes), expectedUpdatedAt } : undefined;
};
