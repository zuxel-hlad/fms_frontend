import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { Button } from '@/shared/ui/button';

interface ResendCodeProps {
  timeLeft: string;
  isAvailable: boolean;
  isPending: boolean;
  onResend: () => void;
}

export function ResendCode({ timeLeft, isAvailable, isPending, onResend }: ResendCodeProps): JSX.Element {
  const t = useTranslations<'auth'>('auth');

  return (
    <Button
      variant="link"
      className="h-auto self-start p-0 text-[13px] font-semibold text-accent-foreground data-disabled:cursor-default data-disabled:font-normal data-disabled:text-muted-foreground data-disabled:hover:no-underline"
      disabled={!isAvailable || isPending}
      focusableWhenDisabled
      onClick={onResend}
    >
      {isAvailable ? t('resendCode') : t('resendIn', { time: timeLeft })}
    </Button>
  );
}
