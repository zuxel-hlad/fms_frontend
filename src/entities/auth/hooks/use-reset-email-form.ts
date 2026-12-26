import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm, type UseFormRegister, useWatch } from 'react-hook-form';
import { useTranslations } from 'use-intl';

import { sendResetCode } from '@/entities/auth/api/auth-api';
import { useFieldError } from '@/entities/auth/hooks/use-field-error';
import { getSendCodeErrorKey } from '@/entities/auth/lib/get-send-code-error-key';
import { resetEmailSchema } from '@/entities/auth/model/schema';
import type { ResetEmailValues } from '@/entities/auth/model/types';

interface ResetEmailFormOptions {
  defaultEmail: string;
  onSent: (email: string) => void;
}

interface ResetEmailFormState {
  register: UseFormRegister<ResetEmailValues>;
  emailError: string | undefined;
  errorMsg: string;
  isSubmitDisabled: boolean;
  isPending: boolean;
  onSubmit: () => Promise<void>;
}

export function useResetEmailForm({ defaultEmail, onSent }: ResetEmailFormOptions): ResetEmailFormState {
  const t = useTranslations();
  const { getFieldError } = useFieldError();
  const { register, handleSubmit, formState, control } = useForm<ResetEmailValues>({
    resolver: zodResolver(resetEmailSchema),
    defaultValues: { email: defaultEmail },
  });
  const email = useWatch<ResetEmailValues, 'email'>({ control, name: 'email' });

  const { isPending, mutate, error } = useMutation<void, Error, ResetEmailValues>({
    mutationFn: sendResetCode,
    onSuccess: (_, values) => onSent(values.email),
  });

  const emailError = getFieldError(formState.errors.email?.message);

  const errorMsg = error ? t(getSendCodeErrorKey(error)) : '';

  const isSubmitDisabled = !email;

  const onSubmit = handleSubmit((values) => mutate(values));

  return { register, emailError, errorMsg, isSubmitDisabled, isPending, onSubmit };
}
