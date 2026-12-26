import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { useNewPasswordForm } from '@/entities/auth';
import { ActionButton } from '@/shared/kit';

import { AuthAlert } from './auth-alert';
import { AuthSwitch } from './auth-switch';
import { PasswordField } from './password-field';

interface NewPasswordFormProps {
  email: string;
  code: string;
  onCodeRejected: () => void;
}

export function NewPasswordForm({ email, code, onCodeRejected }: NewPasswordFormProps): JSX.Element {
  const t = useTranslations();
  const { register, errors, hints, errorMsg, isSubmitDisabled, isPending, onSubmit } = useNewPasswordForm({
    email,
    code,
    onCodeRejected,
  });

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      className="flex flex-col gap-4.5"
    >
      <PasswordField
        {...register('password', { deps: 'confirmPassword' })}
        autoComplete="new-password"
        label={t('auth.newPassword')}
        error={errors.password}
        hint={hints.password}
        autoFocus
      />
      <PasswordField
        {...register('confirmPassword')}
        autoComplete="new-password"
        label={t('auth.repeatPassword')}
        error={errors.confirmPassword}
        hint={hints.confirmPassword && <span className="text-success">{hints.confirmPassword}</span>}
      />
      <AuthAlert message={errorMsg} />
      <ActionButton
        type="submit"
        disabled={isSubmitDisabled}
        isLoading={isPending}
      >
        {t(isPending ? 'auth.savingPassword' : 'auth.savePassword')}
      </ActionButton>
      <AuthSwitch
        question={t('auth.rememberedPassword')}
        linkLabel={t('auth.submit')}
        to="/login"
      />
    </form>
  );
}
