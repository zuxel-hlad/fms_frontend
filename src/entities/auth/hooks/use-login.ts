import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { useForm, type UseFormRegister, useWatch } from 'react-hook-form';
import { useTranslations } from 'use-intl';

import { type AuthTokens, login } from '@/entities/auth/api/auth-api';
import { useStartSession } from '@/entities/auth/hooks/use-start-session';
import { isPasswordTooShort } from '@/entities/auth/model/password-strength';
import { loginSchema, PASSWORD_MIN_LENGTH } from '@/entities/auth/model/schema';
import type { LoginValues } from '@/entities/auth/model/types';
import { useFieldError } from '@/shared/i18n';

interface LoginState {
  register: UseFormRegister<LoginValues>;
  errors: Partial<Record<keyof LoginValues, string>>;
  hints: Partial<Record<keyof LoginValues, string>>;
  errorMsg: string;
  isSubmitDisabled: boolean;
  isPending: boolean;
  onSubmit: () => Promise<void>;
}

const getApiErrorKey = (error: Error): 'auth.invalidCredentials' | 'common.unknownError' =>
  isAxiosError(error) && error.response?.status === 422 ? 'auth.invalidCredentials' : 'common.unknownError';

export function useLogin(): LoginState {
  const t = useTranslations();
  const { startSession } = useStartSession();
  const { getFieldError } = useFieldError({ count: PASSWORD_MIN_LENGTH });
  const { register, handleSubmit, formState, control } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });
  const [email, password] = useWatch<LoginValues, ['email', 'password']>({ control, name: ['email', 'password'] });

  const { isPending, mutate, error } = useMutation<AuthTokens, Error, LoginValues>({
    mutationFn: login,
    onSuccess: startSession,
  });

  const errors: LoginState['errors'] = {
    email: getFieldError(formState.errors.email?.message),
    password: getFieldError(formState.errors.password?.message),
  };

  const hints: LoginState['hints'] = {
    password: isPasswordTooShort(password) ? t('form.minLength', { count: PASSWORD_MIN_LENGTH }) : undefined,
  };

  const errorMsg = error ? t(getApiErrorKey(error)) : '';

  const isSubmitDisabled = !email || !password;

  const onSubmit = handleSubmit((values) => mutate(values));

  return { register, errors, hints, errorMsg, isSubmitDisabled, isPending, onSubmit };
}
