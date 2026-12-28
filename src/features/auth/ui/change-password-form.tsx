import type { JSX, ReactNode } from 'react';
import { useTranslations } from 'use-intl';

import { PASSWORD_MIN_LENGTH, useChangePasswordForm, useLogout } from '@/entities/auth';
import { ActionButton, WarningNote } from '@/shared/kit';
import { cn } from '@/shared/lib/utils';
import { Button } from '@/shared/ui/button';

import { AuthAlert } from './auth-alert';
import { PasswordField } from './password-field';

interface ChangePasswordFormProps {
  email: string;
}

const renderBold = (chunks: ReactNode): JSX.Element => <b className="text-warning">{chunks}</b>;

export function ChangePasswordForm({ email }: ChangePasswordFormProps): JSX.Element {
  const t = useTranslations();
  const { logout: openPasswordReset } = useLogout('/reset');
  const { register, errors, isNewPasswordValid, isPasswordConfirmed, errorMsg, isSubmitDisabled, isPending, onSubmit } =
    useChangePasswordForm();

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      className="flex flex-col gap-4"
    >
      <input
        type="email"
        autoComplete="username"
        value={email}
        readOnly
        hidden
      />
      <PasswordField
        {...register('oldPassword', { deps: 'newPassword' })}
        autoComplete="current-password"
        label={t('auth.currentPassword')}
        error={errors.oldPassword}
      />
      <PasswordField
        {...register('newPassword', { deps: 'confirmPassword' })}
        autoComplete="new-password"
        label={t('auth.newPassword')}
        error={errors.newPassword}
        hint={
          <span className={cn(isNewPasswordValid && 'text-success')}>
            {t('auth.newPasswordRules', { minLength: t('form.minLength', { count: PASSWORD_MIN_LENGTH }) })}
          </span>
        }
      />
      <PasswordField
        {...register('confirmPassword')}
        autoComplete="new-password"
        label={t('auth.repeatNewPassword')}
        error={errors.confirmPassword}
        hint={isPasswordConfirmed && <span className="text-success">{t('auth.passwordsMatch')}</span>}
      />
      <WarningNote size="lg">{t.rich('auth.signOutEverywhereWarning', { b: renderBold })}</WarningNote>
      <AuthAlert message={errorMsg} />
      <ActionButton
        type="submit"
        disabled={isSubmitDisabled}
        isLoading={isPending}
      >
        {t(isPending ? 'kit.saving' : 'auth.changePassword')}
      </ActionButton>
      <Button
        variant="link"
        className="h-auto self-center p-0 text-[15px] font-semibold text-accent-foreground"
        disabled={isPending}
        onClick={openPasswordReset}
      >
        {t('auth.forgotCurrentPassword')}
      </Button>
    </form>
  );
}
