import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { useForm, type UseFormRegister, useWatch } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { useTranslations } from 'use-intl';

import { type AuthTokens, login } from '@/entities/auth/api/auth-api';
import { loginSchema, PASSWORD_MIN_LENGTH } from '@/entities/auth/model/schema';
import type { LoginErrorKey, LoginValues } from '@/entities/auth/model/types';
import { saveToken } from '@/shared/api';
import { ACCESS_TOKEN, REFRESH_TOKEN } from '@/shared/config';

interface LoginState {
  register: UseFormRegister<LoginValues>;
  errors: Partial<Record<keyof LoginValues, string>>;
  errorMsg: string;
  isSubmitDisabled: boolean;
  isPending: boolean;
  onSubmit: () => Promise<void>;
}

const getApiErrorKey = (error: Error): 'auth.invalidCredentials' | 'common.unknownError' =>
  isAxiosError(error) && error.response?.status === 422 ? 'auth.invalidCredentials' : 'common.unknownError';

export function useLogin(): LoginState {
  const t = useTranslations();
  const navigate = useNavigate();
  const { register, handleSubmit, formState, control } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });
  const [email, password] = useWatch<LoginValues, ['email', 'password']>({ control, name: ['email', 'password'] });

  const { isPending, mutate, error } = useMutation<AuthTokens, Error, LoginValues>({
    mutationFn: login,
    onSuccess: ({ access, refresh }) => {
      saveToken(ACCESS_TOKEN, access);
      saveToken(REFRESH_TOKEN, refresh);

      return navigate('/');
    },
  });

  const getError = (key: string | undefined): string | undefined =>
    key ? t(key as LoginErrorKey, { count: PASSWORD_MIN_LENGTH }) : undefined;

  const errors: LoginState['errors'] = {
    email: getError(formState.errors.email?.message),
    password: getError(formState.errors.password?.message),
  };

  const errorMsg = error ? t(getApiErrorKey(error)) : '';

  const isSubmitDisabled = !email || !password;

  const onSubmit = handleSubmit((values) => mutate(values));

  return { register, errors, errorMsg, isSubmitDisabled, isPending, onSubmit };
}
