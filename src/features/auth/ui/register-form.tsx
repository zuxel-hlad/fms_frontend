import { Mail, Phone, User } from 'lucide-react';
import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { useRegister } from '@/entities/auth';
import { ActionButton, FormField } from '@/shared/kit';

import { AuthAlert } from './auth-alert';
import { AuthSwitch } from './auth-switch';
import { PasswordField } from './password-field';
import { PasswordStrength } from './password-strength';

export function RegisterForm(): JSX.Element {
  const t = useTranslations();
  const { register, errors, errorMsg, passwordStrength, passwordLength, isSubmitDisabled, isPending, onSubmit } =
    useRegister();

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
        label={t('noun.email')}
        placeholder={t('auth.emailPlaceholder')}
        icon={Mail}
        error={errors.email}
      />
      <FormField
        {...register('firstName')}
        autoComplete="given-name"
        label={t('noun.firstName')}
        placeholder={t('auth.firstNamePlaceholder')}
        icon={User}
        error={errors.firstName}
      />
      <FormField
        {...register('lastName')}
        autoComplete="family-name"
        label={t('noun.lastName')}
        placeholder={t('auth.lastNamePlaceholder')}
        icon={User}
        error={errors.lastName}
      />
      <FormField
        {...register('phone')}
        type="tel"
        autoComplete="tel"
        label={t('noun.phone')}
        placeholder={t('auth.phonePlaceholder')}
        icon={Phone}
        error={errors.phone}
      />
      <div className="flex flex-col gap-2">
        <PasswordField
          {...register('password')}
          autoComplete="new-password"
          label={t('auth.password')}
          error={errors.password}
        />
        <PasswordStrength
          level={passwordStrength}
          length={passwordLength}
        />
      </div>
      <AuthAlert message={errorMsg} />
      <ActionButton
        type="submit"
        disabled={isSubmitDisabled}
        isLoading={isPending}
      >
        {t(isPending ? 'auth.registerSubmitting' : 'auth.registerSubmit')}
      </ActionButton>
      <AuthSwitch
        question={t('auth.hasAccount')}
        linkLabel={t('auth.submit')}
        to="/login"
      />
    </form>
  );
}
