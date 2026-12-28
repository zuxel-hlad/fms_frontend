import { z } from 'zod';

import { type OrderFilterParams, type OrderFilters, OrderStatus, PaymentType } from '@/entities/order/model/types';
import { getIdParam } from '@/shared/lib/id-param';
import { normalizeSearch } from '@/shared/lib/normalize-search';

const DAY_START = '00:00:00.000';
const DAY_END = '23:59:59.999';

const dateSchema = z.iso.date();

const getDate = (searchParams: URLSearchParams, name: 'dateFrom' | 'dateTo'): string =>
  dateSchema.safeParse(searchParams.get(name)).data ?? '';

const getStatus = (searchParams: URLSearchParams): OrderStatus | '' =>
  Object.values(OrderStatus).find((status) => status === searchParams.get('status')) ?? '';

const getPaymentType = (searchParams: URLSearchParams): PaymentType | '' =>
  Object.values(PaymentType).find((paymentType) => paymentType === searchParams.get('paymentType')) ?? '';

const toLocalMoment = (date: string, time: string): string | undefined =>
  date ? new Date(`${date}T${time}`).toISOString() : undefined;

export const getOrderFilters = (searchParams: URLSearchParams): OrderFilters => ({
  search: searchParams.get('search') ?? '',
  orderId: getIdParam(searchParams, 'orderId'),
  status: getStatus(searchParams),
  paymentType: getPaymentType(searchParams),
  dateFrom: getDate(searchParams, 'dateFrom'),
  dateTo: getDate(searchParams, 'dateTo'),
});

export const getOrderFilterParams = (filters: OrderFilters): OrderFilterParams => ({
  search: normalizeSearch(filters.search) || undefined,
  orderId: filters.orderId || undefined,
  status: filters.status || undefined,
  paymentType: filters.paymentType || undefined,
  dateFrom: toLocalMoment(filters.dateFrom, DAY_START),
  dateTo: toLocalMoment(filters.dateTo, DAY_END),
});
