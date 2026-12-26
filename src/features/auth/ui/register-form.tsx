import { Mail, Phone, User } from 'lucide-react';
import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { PasswordStrengthLevel } from '@/entities/auth';
import { ActionButton, FormField } from '@/shared/kit';

import { AuthSwitch } from './auth-switch';
import { PasswordField } from './password-field';
import { PasswordStrength } from './password-strength';

export function RegisterForm(): JSX.Element {
  const t = useTranslations();

  return (
    <form
      noValidate
      className="flex flex-col gap-4.5"
    >
      <FormField
        name="email"
        type="email"
        autoComplete="username"
        label={t('noun.email')}
        placeholder={t('auth.emailPlaceholder')}
        icon={Mail}
      />
      <FormField
        name="firstName"
        autoComplete="given-name"
        label={t('noun.firstName')}
        placeholder={t('auth.firstNamePlaceholder')}
        icon={User}
      />
      <FormField
        name="lastName"
        autoComplete="family-name"
        label={t('noun.lastName')}
        placeholder={t('auth.lastNamePlaceholder')}
        icon={User}
      />
      <FormField
        name="phone"
        type="tel"
        autoComplete="tel"
        label={t('noun.phone')}
        placeholder={t('auth.phonePlaceholder')}
        icon={Phone}
      />
      <div className="flex flex-col gap-2">
        <PasswordField
          name="password"
          autoComplete="new-password"
          label={t('auth.password')}
        />
        <PasswordStrength
          level={PasswordStrengthLevel.EMPTY}
          length={0}
        />
      </div>
      <ActionButton
        type="submit"
        disabled
      >
        {t('auth.registerSubmit')}
      </ActionButton>
      <AuthSwitch
        question={t('auth.hasAccount')}
        linkLabel={t('auth.submit')}
        to="/login"
      />
    </form>
  );
}
