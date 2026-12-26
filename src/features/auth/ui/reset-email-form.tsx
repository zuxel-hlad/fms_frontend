import { Mail } from 'lucide-react';
import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { useResetEmailForm } from '@/entities/auth';
import { ActionButton, FormField } from '@/shared/kit';

import { AuthAlert } from './auth-alert';
import { AuthSwitch } from './auth-switch';

interface ResetEmailFormProps {
  defaultEmail: string;
  onSent: (email: string) => void;
}

export function ResetEmailForm({ defaultEmail, onSent }: ResetEmailFormProps): JSX.Element {
  const t = useTranslations();
  const { register, emailError, errorMsg, isSubmitDisabled, isPending, onSubmit } = useResetEmailForm({
    defaultEmail,
    onSent,
  });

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
        error={emailError}
        autoFocus
      />
      <AuthAlert message={errorMsg} />
      <ActionButton
        type="submit"
        disabled={isSubmitDisabled}
        isLoading={isPending}
      >
        {t(isPending ? 'auth.sendingCode' : 'auth.sendCode')}
      </ActionButton>
      <AuthSwitch
        question={t('auth.rememberedPassword')}
        linkLabel={t('auth.submit')}
        to="/login"
      />
    </form>
  );
}
