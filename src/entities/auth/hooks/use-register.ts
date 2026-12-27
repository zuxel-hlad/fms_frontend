import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm, type UseFormRegister, useWatch } from 'react-hook-form';
import { useTranslations } from 'use-intl';

import { type AuthTokens, registerAdmin } from '@/entities/auth/api/auth-api';
import { useStartSession } from '@/entities/auth/hooks/use-start-session';
import { getPasswordStrength } from '@/entities/auth/model/password-strength';
import { PASSWORD_MIN_LENGTH, registerSchema } from '@/entities/auth/model/schema';
import type { PasswordStrengthLevel, RegisterValues } from '@/entities/auth/model/types';
import { getRejectedField } from '@/entities/user/@x/auth';
import { useFieldError } from '@/shared/i18n';

interface RegisterState {
  register: UseFormRegister<RegisterValues>;
  errors: Partial<Record<keyof RegisterValues, string>>;
  errorMsg: string;
  passwordStrength: PasswordStrengthLevel;
  passwordLength: number;
  isSubmitDisabled: boolean;
  isPending: boolean;
  onSubmit: () => Promise<void>;
}

export function useRegister(): RegisterState {
  const t = useTranslations();
  const { startSession } = useStartSession();
  const { getFieldError } = useFieldError({ count: PASSWORD_MIN_LENGTH });
  const { register, handleSubmit, formState, control, setError } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { email: '', password: '', firstName: '', lastName: '', phone: '' },
  });
  const values = useWatch<RegisterValues>({ control });

  const showRejectedField = (error: Error): void => {
    const field = getRejectedField(error);

    if (field) {
      setError(field.name, { message: field.message }, { shouldFocus: true });
    }
  };

  const { isPending, mutate, error } = useMutation<AuthTokens, Error, RegisterValues>({
    mutationFn: registerAdmin,
    onSuccess: startSession,
    onError: showRejectedField,
  });

  const errors: RegisterState['errors'] = {
    email: getFieldError(formState.errors.email?.message),
    password: getFieldError(formState.errors.password?.message),
    firstName: getFieldError(formState.errors.firstName?.message),
    lastName: getFieldError(formState.errors.lastName?.message),
    phone: getFieldError(formState.errors.phone?.message),
  };

  const errorMsg = error && !getRejectedField(error) ? t('common.unknownError') : '';

  const passwordLength = values.password?.length ?? 0;

  const passwordStrength = getPasswordStrength(values.password ?? '');

  const isSubmitDisabled = Object.values(values).some((value) => !value);

  const onSubmit = handleSubmit((submitted) => mutate(submitted));

  return { register, errors, errorMsg, passwordStrength, passwordLength, isSubmitDisabled, isPending, onSubmit };
}
