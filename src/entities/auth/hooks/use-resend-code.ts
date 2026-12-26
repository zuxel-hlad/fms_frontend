import { useMutation } from '@tanstack/react-query';
import { useTranslations } from 'use-intl';

import { sendResetCode } from '@/entities/auth/api/auth-api';
import { useCountdown } from '@/entities/auth/hooks/use-countdown';
import { getSendCodeErrorKey } from '@/entities/auth/lib/get-send-code-error-key';
import type { ResetEmailValues } from '@/entities/auth/model/types';

const RESEND_DELAY_SECONDS = 60;

interface ResendCodeOptions {
  email: string;
  isAvailableAtOnce: boolean;
  onResent: () => void;
}

interface ResendCodeState {
  timeLeft: string;
  isResendAvailable: boolean;
  isResending: boolean;
  resendErrorMsg: string;
  resend: () => void;
}

const formatTime = (seconds: number): string => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

export function useResendCode({ email, isAvailableAtOnce, onResent }: ResendCodeOptions): ResendCodeState {
  const t = useTranslations();
  const initialSeconds = isAvailableAtOnce ? 0 : RESEND_DELAY_SECONDS;
  const { secondsLeft, restart } = useCountdown(RESEND_DELAY_SECONDS, initialSeconds);

  const handleResent = (): void => {
    restart();
    onResent();
  };

  const {
    isPending: isResending,
    mutate,
    error,
  } = useMutation<void, Error, ResetEmailValues>({ mutationFn: sendResetCode, onSuccess: handleResent });

  const timeLeft = formatTime(secondsLeft);

  const isResendAvailable = secondsLeft === 0;

  const resendErrorMsg = error ? t(getSendCodeErrorKey(error)) : '';

  const resend = (): void => mutate({ email });

  return { timeLeft, isResendAvailable, isResending, resendErrorMsg, resend };
}
