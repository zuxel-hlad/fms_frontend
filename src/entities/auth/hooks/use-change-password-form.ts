import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { useForm, type UseFormRegister, useWatch } from 'react-hook-form';
import { useTranslations } from 'use-intl';

import { type AuthTokens, changePassword } from '@/entities/auth/api/auth-api';
import { useLogout } from '@/entities/auth/hooks/use-logout';
import { changePasswordSchema, PASSWORD_MIN_LENGTH } from '@/entities/auth/model/schema';
import type { ChangePasswordErrorKey, ChangePasswordValues } from '@/entities/auth/model/types';
import { getRefreshToken } from '@/shared/api';
import { useFieldError } from '@/shared/i18n';
import { showSuccessToast } from '@/shared/kit';

interface ChangePasswordFormState {
  register: UseFormRegister<ChangePasswordValues>;
  errors: Partial<Record<keyof ChangePasswordValues, string>>;
  isNewPasswordValid: boolean;
  isPasswordConfirmed: boolean;
  errorMsg: string;
  isSubmitDisabled: boolean;
  isPending: boolean;
  onSubmit: () => Promise<void>;
}

const WRONG_PASSWORD_ERROR: ChangePasswordErrorKey = 'auth.wrongCurrentPassword';

const isWrongPasswordError = (error: Error): boolean => isAxiosError(error) && error.response?.status === 422;

export function useChangePasswordForm(): ChangePasswordFormState {
  const t = useTranslations();
  const { logout } = useLogout();
  const { getFieldError } = useFieldError({ count: PASSWORD_MIN_LENGTH });
  const { register, handleSubmit, formState, control, setError } = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { oldPassword: '', newPassword: '', confirmPassword: '' },
  });
  const [oldPassword, newPassword, confirmPassword] = useWatch<
    ChangePasswordValues,
    ['oldPassword', 'newPassword', 'confirmPassword']
  >({ control, name: ['oldPassword', 'newPassword', 'confirmPassword'] });

  const handleSaved = (): void => {
    showSuccessToast(t('auth.passwordChanged'));
    logout();
  };

  const handleSaveError = (error: Error): void => {
    if (isWrongPasswordError(error)) {
      setError('oldPassword', { message: WRONG_PASSWORD_ERROR }, { shouldFocus: true });
    }
  };

  const { isPending, mutate, error } = useMutation<AuthTokens, Error, ChangePasswordValues>({
    mutationFn: changePassword,
    onSuccess: handleSaved,
    onError: handleSaveError,
  });

  const isNewPasswordLongEnough = newPassword.length >= PASSWORD_MIN_LENGTH;
  const isNewPasswordSame = isNewPasswordLongEnough && newPassword === oldPassword;
  const isNewPasswordValid = isNewPasswordLongEnough && !isNewPasswordSame;
  const isPasswordConfirmed = isNewPasswordValid && confirmPassword === newPassword;
  const isConfirmPasswordWrong = !newPassword.startsWith(confirmPassword);

  const submittedErrorKey = formState.errors.confirmPassword?.message;
  const confirmPasswordErrorKey = isConfirmPasswordWrong ? 'auth.passwordMismatch' : submittedErrorKey;

  const submittedNewPasswordErrorKey = formState.errors.newPassword?.message;
  const newPasswordErrorKey = isNewPasswordSame ? 'auth.passwordSame' : submittedNewPasswordErrorKey;

  const errors: ChangePasswordFormState['errors'] = {
    oldPassword: getFieldError(formState.errors.oldPassword?.message),
    newPassword: getFieldError(newPasswordErrorKey),
    confirmPassword: getFieldError(confirmPasswordErrorKey),
  };

  const isUnexplainedError = error && !isWrongPasswordError(error) && Boolean(getRefreshToken());
  const errorMsg = isUnexplainedError ? t('common.unknownError') : '';

  const isSubmitDisabled = !oldPassword || !newPassword || !confirmPassword;

  const onSubmit = handleSubmit((values) => mutate(values));

  return {
    register,
    errors,
    isNewPasswordValid,
    isPasswordConfirmed,
    errorMsg,
    isSubmitDisabled,
    isPending,
    onSubmit,
  };
}
