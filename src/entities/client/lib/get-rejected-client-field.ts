import { isAxiosError } from 'axios';

import type { ClientErrorKey } from '@/entities/client/model/types';
import { getRejectedField } from '@/entities/user/@x/client';

interface RejectedClientField {
  name: 'username' | 'email' | 'phone';
  message: string;
}

const BACKEND_USERNAME_MESSAGE = 'Username has been taken';

const USERNAME_TAKEN_ERROR: ClientErrorKey = 'client.usernameTaken';

export const getRejectedClientField = (error: Error): RejectedClientField | undefined => {
  const isUsernameTaken =
    isAxiosError<{ message?: string }>(error) && error.response?.data?.message === BACKEND_USERNAME_MESSAGE;

  return isUsernameTaken ? { name: 'username', message: USERNAME_TAKEN_ERROR } : getRejectedField(error);
};
