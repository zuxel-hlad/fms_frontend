import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useController, useForm } from 'react-hook-form';
import { useTranslations } from 'use-intl';

import { useResendCode } from '@/entities/auth/hooks/use-resend-code';
import { resetCodeSchema } from '@/entities/auth/model/schema';
import type { ResetCodeValues } from '@/entities/auth/model/types';

interface ResetCodeFormOptions {
  email: string;
  isCodeRejected: boolean;
  onConfirm: (code: string) => void;
}

interface ResetCodeFormState {
  code: string;
  changeCode: (code: string) => void;
  errorMsg: string;
  timeLeft: string;
  isResendAvailable: boolean;
  isResending: boolean;
  resend: () => void;
  isSubmitDisabled: boolean;
  onSubmit: () => Promise<void>;
}

export function useResetCodeForm({ email, isCodeRejected, onConfirm }: ResetCodeFormOptions): ResetCodeFormState {
  const t = useTranslations();
  const [isCodeRejectionShown, setIsCodeRejectionShown] = useState<boolean>(isCodeRejected);
  const { handleSubmit, control, reset } = useForm<ResetCodeValues>({
    resolver: zodResolver(resetCodeSchema),
    defaultValues: { code: '' },
  });
  const { field } = useController<ResetCodeValues, 'code'>({ control, name: 'code' });

  const clearRejectedCode = (): void => {
    setIsCodeRejectionShown(false);
    reset();
  };

  const { timeLeft, isResendAvailable, isResending, resendErrorMsg, resend } = useResendCode({
    email,
    isAvailableAtOnce: isCodeRejected,
    onResent: clearRejectedCode,
  });

  const code = field.value;

  const changeCode = (value: string): void => field.onChange(value);

  const codeRejectedMsg = isCodeRejectionShown ? t('auth.codeRejected') : '';

  const errorMsg = resendErrorMsg || codeRejectedMsg;

  const isSubmitDisabled = !resetCodeSchema.safeParse({ code }).success;

  const onSubmit = handleSubmit((values) => onConfirm(values.code));

  return {
    code,
    changeCode,
    errorMsg,
    timeLeft,
    isResendAvailable,
    isResending,
    resend,
    isSubmitDisabled,
    onSubmit,
  };
}
