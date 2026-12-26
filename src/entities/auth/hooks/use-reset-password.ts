import { useState } from 'react';

import { ResetStep } from '@/entities/auth/model/types';

interface ResetPasswordState {
  step: ResetStep;
  email: string;
  code: string;
  isCodeRejected: boolean;
  openEmailStep: () => void;
  openCodeStep: (email: string) => void;
  openPasswordStep: (code: string) => void;
  rejectCode: () => void;
}

export function useResetPassword(): ResetPasswordState {
  const [step, setStep] = useState<ResetStep>(ResetStep.EMAIL);
  const [email, setEmail] = useState<string>('');
  const [code, setCode] = useState<string>('');
  const [isCodeRejected, setIsCodeRejected] = useState<boolean>(false);

  const openEmailStep = (): void => {
    setIsCodeRejected(false);
    setStep(ResetStep.EMAIL);
  };

  const openCodeStep = (sentEmail: string): void => {
    setEmail(sentEmail);
    setStep(ResetStep.CODE);
  };

  const openPasswordStep = (enteredCode: string): void => {
    setCode(enteredCode);
    setIsCodeRejected(false);
    setStep(ResetStep.PASSWORD);
  };

  const rejectCode = (): void => {
    setIsCodeRejected(true);
    setStep(ResetStep.CODE);
  };

  return { step, email, code, isCodeRejected, openEmailStep, openCodeStep, openPasswordStep, rejectCode };
}
