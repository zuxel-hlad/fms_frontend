import { isAxiosError } from 'axios';

type SendCodeErrorKey = 'auth.emailNotFound' | 'auth.tooManyAttempts' | 'common.unknownError';

export const getSendCodeErrorKey = (error: Error): SendCodeErrorKey => {
  const status = isAxiosError(error) ? error.response?.status : undefined;

  if (status === 422) return 'auth.emailNotFound';
  if (status === 429) return 'auth.tooManyAttempts';

  return 'common.unknownError';
};
