import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { useForm, type UseFormRegister, useWatch } from 'react-hook-form';
import { useTranslations } from 'use-intl';

import { type AuthTokens, registerAdmin } from '@/entities/auth/api/auth-api';
import { useFieldError } from '@/entities/auth/hooks/use-field-error';
import { useStartSession } from '@/entities/auth/hooks/use-start-session';
import { getPasswordStrength } from '@/entities/auth/model/password-strength';
import { registerSchema } from '@/entities/auth/model/schema';
import type { PasswordStrengthLevel, RegisterErrorKey, RegisterValues } from '@/entities/auth/model/types';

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

interface RejectedField {
  name: keyof RegisterValues;
  message: RegisterErrorKey;
}

const BACKEND_PHONE_MESSAGE = 'phone must be a valid phone number';

const getRejectedField = (error: Error): RejectedField | undefined => {
  if (!isAxiosError<{ message?: string | string[] }>(error)) return undefined;

  const { status, data } = error.response ?? {};

  if (status === 422) return { name: 'email', message: 'auth.emailTaken' };
  if (status === 400 && data?.message?.includes(BACKEND_PHONE_MESSAGE)) {
    return { name: 'phone', message: 'form.phoneInvalid' };
  }

  return undefined;
};

export function useRegister(): RegisterState {
  const t = useTranslations();
  const { startSession } = useStartSession();
  const { getFieldError } = useFieldError();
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
