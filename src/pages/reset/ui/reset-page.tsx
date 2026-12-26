import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { ResetStep, useResetPassword } from '@/entities/auth';
import { AuthCard, NewPasswordForm, ResetCodeForm, ResetEmailForm, ResetSteps } from '@/features/auth';

const STEP_TEXT_KEYS = {
  [ResetStep.EMAIL]: { title: 'resetTitle', subtitle: 'resetSubtitle' },
  [ResetStep.CODE]: { title: 'codeTitle', subtitle: 'codeSubtitle' },
  [ResetStep.PASSWORD]: { title: 'newPasswordTitle', subtitle: 'newPasswordSubtitle' },
} as const;

export function ResetPage(): JSX.Element {
  const t = useTranslations<'auth'>('auth');
  const { step, email, code, isCodeRejected, openEmailStep, openCodeStep, openPasswordStep, rejectCode } =
    useResetPassword();
  const { title, subtitle } = STEP_TEXT_KEYS[step];

  return (
    <AuthCard
      title={t(title)}
      subtitle={t(subtitle, { email })}
      header={<ResetSteps current={step} />}
    >
      {step === ResetStep.EMAIL && (
        <ResetEmailForm
          defaultEmail={email}
          onSent={openCodeStep}
        />
      )}
      {step === ResetStep.CODE && (
        <ResetCodeForm
          email={email}
          isCodeRejected={isCodeRejected}
          onConfirm={openPasswordStep}
          onChangeEmail={openEmailStep}
        />
      )}
      {step === ResetStep.PASSWORD && (
        <NewPasswordForm
          email={email}
          code={code}
          onCodeRejected={rejectCode}
        />
      )}
    </AuthCard>
  );
}
