import { isAxiosError } from 'axios';

export const isNotFoundError = (error: Error): boolean => isAxiosError(error) && error.response?.status === 404;
