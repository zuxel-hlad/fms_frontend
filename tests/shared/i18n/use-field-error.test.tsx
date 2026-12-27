import { renderHook } from '@testing-library/react';

import { I18nProvider } from '@/app/i18n/i18n-provider';
import { useFieldError } from '@/shared/i18n';

test('translates the error of a field and fills in its values', () => {
  const { result } = renderHook(() => useFieldError({ count: 8 }), { wrapper: I18nProvider });

  expect(result.current.getFieldError('form.emailInvalid')).toBe('Некоректний email');
  expect(result.current.getFieldError('form.minLength')).toBe('Мінімум 8 символів');
});

test('gives nothing for a field without an error', () => {
  const { result } = renderHook(() => useFieldError(), { wrapper: I18nProvider });

  expect(result.current.getFieldError(undefined)).toBeUndefined();
});
