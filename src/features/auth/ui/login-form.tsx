import { Mail } from 'lucide-react';
import type { JSX } from 'react';
import { Link } from 'react-router';
import { useTranslations } from 'use-intl';

import { useLogin } from '@/entities/auth';
import { ActionButton, FormField } from '@/shared/kit';

import { PasswordField } from './password-field';

export function LoginForm(): JSX.Element {
  const t = useTranslations<'auth'>('auth');
  const { register, errors, errorMsg, isSubmitDisabled, isPending, onSubmit } = useLogin();

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      className="flex flex-col gap-4.5"
    >
      <FormField
        {...register('email')}
        type="email"
        autoComplete="username"
        label={t('email')}
        placeholder={t('emailPlaceholder')}
        icon={Mail}
        error={errors.email}
      />
      <PasswordField
        {...register('password')}
        autoComplete="current-password"
        label={t('password')}
        error={errors.password}
        labelAction={
          <Link
            to="/reset"
            className="rounded-sm text-accent-foreground hover:text-foreground"
          >
            {t('forgotPassword')}
          </Link>
        }
      />
      {errorMsg && (
        <p
          role="alert"
          className="text-center text-sm text-destructive"
        >
          {errorMsg}
        </p>
      )}
      <ActionButton
        type="submit"
        disabled={isSubmitDisabled}
        isLoading={isPending}
      >
        {t(isPending ? 'submitting' : 'submit')}
      </ActionButton>
      <p className="text-center text-[15px] text-subtle-foreground">
        {t('noAccount')}{' '}
        <Link
          to="/register"
          className="rounded-sm font-bold text-accent-foreground hover:text-foreground"
        >
          {t('register')}
        </Link>
      </p>
    </form>
  );
}
