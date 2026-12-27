import { isAxiosError } from 'axios';

export const isPizzaDuplicate = (error: Error): boolean => isAxiosError(error) && error.response?.status === 409;
