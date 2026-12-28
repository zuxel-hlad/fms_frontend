import { isAxiosError } from 'axios';

const BACKEND_PHONE_MESSAGE = 'primaryPhone must be a valid phone number';

const MISSING_ORDER_MESSAGE = 'Order not found';

const LACKING_BONUSES_MESSAGE = 'Payment failed. Not enough bonuses';

const MISSING_PART_ENDING = 'not found';

const getMessages = (error: Error): string[] =>
  isAxiosError<{ message?: string | string[] }>(error) ? [error.response?.data?.message ?? []].flat() : [];

export const isPhoneRejected = (error: Error): boolean => getMessages(error).includes(BACKEND_PHONE_MESSAGE);

export const isOrderPartMissing = (error: Error): boolean =>
  getMessages(error).some((message) => message !== MISSING_ORDER_MESSAGE && message.endsWith(MISSING_PART_ENDING));

export const isBonusesLacking = (error: Error): boolean => getMessages(error).includes(LACKING_BONUSES_MESSAGE);
