import { isAxiosError } from 'axios';

import type { PersonalDataErrorKey } from '@/entities/user/model/types';

interface RejectedField {
  name: 'email' | 'phone';
  message: PersonalDataErrorKey;
}

const BACKEND_PHONE_MESSAGE = 'phone must be a valid phone number';

export const getRejectedField = (error: Error): RejectedField | undefined => {
  if (!isAxiosError<{ message?: string | string[] }>(error)) return undefined;

  const { status, data } = error.response ?? {};

  if (status === 422) return { name: 'email', message: 'form.emailTaken' };
  if (status === 400 && data?.message?.includes(BACKEND_PHONE_MESSAGE)) {
    return { name: 'phone', message: 'form.phoneInvalid' };
  }

  return undefined;
};
