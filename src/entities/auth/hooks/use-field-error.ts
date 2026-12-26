import { useTranslations } from 'use-intl';

import { PASSWORD_MIN_LENGTH } from '@/entities/auth/model/schema';
import type { RegisterErrorKey } from '@/entities/auth/model/types';

interface FieldErrorState {
  getFieldError: (key: string | undefined) => string | undefined;
}

export function useFieldError(): FieldErrorState {
  const t = useTranslations();

  const getFieldError = (key: string | undefined): string | undefined =>
    key ? t(key as RegisterErrorKey, { count: PASSWORD_MIN_LENGTH }) : undefined;

  return { getFieldError };
}
