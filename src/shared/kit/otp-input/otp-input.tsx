import { OTPField } from '@base-ui/react/otp-field';
import { type JSX, useId } from 'react';
import { useTranslations } from 'use-intl';

interface OtpInputProps {
  label: string;
  length: number;
  value: string;
  onChange: (value: string) => void;
  autoFocus?: boolean;
}

export function OtpInput({ label, length, value, onChange, autoFocus = false }: OtpInputProps): JSX.Element {
  const t = useTranslations<'kit'>('kit');
  const id = useId();

  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2.5 block text-sm font-semibold"
      >
        {label}
      </label>
      <OTPField.Root
        id={id}
        length={length}
        value={value}
        onValueChange={onChange}
        className="flex justify-between gap-2"
      >
        {Array.from({ length }, (_, index) => (
          <OTPField.Input
            key={index}
            autoFocus={autoFocus && index === 0}
            aria-label={index === 0 ? undefined : t('codeDigit', { index: index + 1, total: length })}
            className="h-14 w-full max-w-11.5 min-w-0 rounded-[10px] border border-border bg-card text-center text-[22px] font-semibold transition-colors outline-none focus:border-ring focus:ring-1 focus:ring-ring data-filled:border-input lg:max-w-13"
          />
        ))}
      </OTPField.Root>
    </div>
  );
}
