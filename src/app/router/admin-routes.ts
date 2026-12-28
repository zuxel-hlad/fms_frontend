import { Leaf, Package, Pizza, UserRound, Users } from 'lucide-react';

import { AdminsPage } from '@/pages/admins';
import { ClientsPage } from '@/pages/clients';
import { ExtrasPage } from '@/pages/extras';
import { OrdersPage } from '@/pages/orders';
import { PizzasPage } from '@/pages/pizzas';

import type { AdminRoute } from './types';

export const adminRoutes: AdminRoute[] = [
  { path: '/orders', Component: OrdersPage, handle: { titleKey: 'orders.title', Icon: Package } },
  { path: '/pizzas', Component: PizzasPage, handle: { titleKey: 'pizzas.title', Icon: Pizza } },
  { path: '/extras', Component: ExtrasPage, handle: { titleKey: 'extras.title', Icon: Leaf } },
  { path: '/clients', Component: ClientsPage, handle: { titleKey: 'clients.title', Icon: UserRound } },
  { path: '/admins', Component: AdminsPage, handle: { titleKey: 'admins.title', Icon: Users } },
];
