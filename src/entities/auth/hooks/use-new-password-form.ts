import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { useForm, type UseFormRegister, useWatch } from 'react-hook-form';
import { useTranslations } from 'use-intl';

import { type AuthTokens, resetPassword } from '@/entities/auth/api/auth-api';
import { useStartSession } from '@/entities/auth/hooks/use-start-session';
import { newPasswordSchema, PASSWORD_MIN_LENGTH } from '@/entities/auth/model/schema';
import type { NewPasswordValues } from '@/entities/auth/model/types';
import { useFieldError } from '@/shared/i18n';

interface NewPasswordFormOptions {
  email: string;
  code: string;
  onCodeRejected: () => void;
}

interface NewPasswordFormState {
  register: UseFormRegister<NewPasswordValues>;
  errors: Partial<Record<keyof NewPasswordValues, string>>;
  hints: Partial<Record<keyof NewPasswordValues, string>>;
  errorMsg: string;
  isSubmitDisabled: boolean;
  isPending: boolean;
  onSubmit: () => Promise<void>;
}

const isCodeError = (error: Error): boolean => isAxiosError(error) && error.response?.status === 422;

export function useNewPasswordForm({ email, code, onCodeRejected }: NewPasswordFormOptions): NewPasswordFormState {
  const t = useTranslations();
  const { startSession } = useStartSession();
  const { getFieldError } = useFieldError({ count: PASSWORD_MIN_LENGTH });
  const { register, handleSubmit, formState, control } = useForm<NewPasswordValues>({
    resolver: zodResolver(newPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });
  const [password, confirmPassword] = useWatch<NewPasswordValues, ['password', 'confirmPassword']>({
    control,
    name: ['password', 'confirmPassword'],
  });

  const saveNewPassword = ({ password: newPassword }: NewPasswordValues): Promise<AuthTokens> =>
    resetPassword({ email, code, password: newPassword });

  const handleSaveError = (error: Error): void => {
    if (isCodeError(error)) {
      onCodeRejected();
    }
  };

  const { isPending, mutate, error } = useMutation<AuthTokens, Error, NewPasswordValues>({
    mutationFn: saveNewPassword,
    onSuccess: startSession,
    onError: handleSaveError,
  });

  const isConfirmPasswordWrong = !password.startsWith(confirmPassword);
  const isPasswordTooShort = password.length > 0 && password.length < PASSWORD_MIN_LENGTH;
  const isPasswordConfirmed = confirmPassword.length > 0 && confirmPassword === password;

  const submittedErrorKey = formState.errors.confirmPassword?.message;
  const confirmPasswordErrorKey = isConfirmPasswordWrong ? 'auth.passwordMismatch' : submittedErrorKey;

  const errors: NewPasswordFormState['errors'] = {
    password: getFieldError(formState.errors.password?.message),
    confirmPassword: getFieldError(confirmPasswordErrorKey),
  };

  const hints: NewPasswordFormState['hints'] = {
    password: isPasswordTooShort ? t('form.minLength', { count: PASSWORD_MIN_LENGTH }) : undefined,
    confirmPassword: isPasswordConfirmed ? t('auth.passwordsMatch') : undefined,
  };

  const errorMsg = error && !isCodeError(error) ? t('common.unknownError') : '';

  const isSubmitDisabled = !password || !confirmPassword;

  const onSubmit = handleSubmit((values) => mutate(values));

  return { register, errors, hints, errorMsg, isSubmitDisabled, isPending, onSubmit };
}
