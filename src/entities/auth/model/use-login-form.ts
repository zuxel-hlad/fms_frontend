import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, type UseFormRegister, useWatch } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { useTranslations } from 'use-intl';

import { type LoginErrorKey, loginSchema, type LoginValues } from './login-schema';
import { useSessionStore } from './session-store';

interface LoginFormState {
  register: UseFormRegister<LoginValues>;
  errors: Partial<Record<keyof LoginValues, string>>;
  isSubmitDisabled: boolean;
  onSubmit: () => Promise<void>;
}

export function useLoginForm(): LoginFormState {
  const t = useTranslations<'auth'>('auth');
  const navigate = useNavigate();
  const signIn = useSessionStore<() => void>((state) => state.signIn);
  const { register, handleSubmit, formState, control } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const [email, password] = useWatch({ control, name: ['email', 'password'] });

  const getError = (key: string | undefined): string | undefined => (key ? t(key as LoginErrorKey) : undefined);

  return {
    register,
    errors: {
      email: getError(formState.errors.email?.message),
      password: getError(formState.errors.password?.message),
    },
    isSubmitDisabled: !email || !password,
    onSubmit: handleSubmit(() => {
      signIn();
      return navigate('/');
    }),
  };
}
