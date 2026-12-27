import { isAxiosError } from 'axios';

const BACKEND_DUPLICATE_MESSAGE = 'Extra ingredient already exist.';

export const isExtraIngredientDuplicate = (error: Error): boolean =>
  isAxiosError<{ message?: string | string[] }>(error) &&
  error.response?.status === 400 &&
  error.response.data?.message === BACKEND_DUPLICATE_MESSAGE;

export const isExtraIngredientMissing = (error: Error): boolean =>
  isAxiosError(error) && error.response?.status === 404;
