import { type MessageKeys, type Messages, type NestedKeyOf, type TranslationValues, useTranslations } from 'use-intl';

type FieldErrorKey = MessageKeys<Messages, NestedKeyOf<Messages>>;

interface FieldErrorState {
  getFieldError: (key: string | undefined) => string | undefined;
}

export function useFieldError(values?: TranslationValues): FieldErrorState {
  const t = useTranslations();

  const getFieldError = (key: string | undefined): string | undefined =>
    key ? t(key as FieldErrorKey, values) : undefined;

  return { getFieldError };
}
