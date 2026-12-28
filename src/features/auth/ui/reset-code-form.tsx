import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { RESET_CODE_LENGTH, useResetCodeForm } from '@/entities/auth';
import { ActionButton, OtpInput } from '@/shared/kit';
import { Button } from '@/shared/ui/button';

import { AuthAlert } from './auth-alert';
import { AuthSwitch } from './auth-switch';
import { ResendCode } from './resend-code';

interface ResetCodeFormProps {
  email: string;
  isCodeRejected: boolean;
  onConfirm: (code: string) => void;
  onChangeEmail: () => void;
}

export function ResetCodeForm({ email, isCodeRejected, onConfirm, onChangeEmail }: ResetCodeFormProps): JSX.Element {
  const t = useTranslations();
  const { code, changeCode, errorMsg, timeLeft, isResendAvailable, isResending, resend, isSubmitDisabled, onSubmit } =
    useResetCodeForm({ email, isCodeRejected, onConfirm });

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      className="flex flex-col gap-4.5"
    >
      <div className="flex flex-col gap-2.5">
        <OtpInput
          label={t('auth.codeLabel')}
          length={RESET_CODE_LENGTH}
          value={code}
          onChange={changeCode}
          autoFocus
        />
        <ResendCode
          timeLeft={timeLeft}
          isAvailable={isResendAvailable}
          isPending={isResending}
          onResend={resend}
        />
      </div>
      <AuthAlert message={errorMsg} />
      <ActionButton
        type="submit"
        disabled={isSubmitDisabled}
      >
        {t('auth.confirmCode')}
      </ActionButton>
      <Button
        variant="link"
        className="h-auto p-0 text-[15px] font-semibold text-accent-foreground"
        onClick={onChangeEmail}
      >
        {t('auth.changeEmail')}
      </Button>
      <AuthSwitch
        question={t('auth.rememberedPassword')}
        linkLabel={t('auth.submit')}
        to="/login"
      />
    </form>
  );
}
