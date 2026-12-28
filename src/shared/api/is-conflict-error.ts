import { isAxiosError } from 'axios';

export const isConflictError = (error: Error): boolean => isAxiosError(error) && error.response?.status === 409;
