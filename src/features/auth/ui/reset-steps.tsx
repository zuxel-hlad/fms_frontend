import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { ResetStep } from '@/entities/auth';
import { cn } from '@/shared/lib/utils';

interface ResetStepsProps {
  current: ResetStep;
}

const STEPS = [
  { step: ResetStep.EMAIL, labelKey: 'stepEmail' },
  { step: ResetStep.CODE, labelKey: 'stepCode' },
  { step: ResetStep.PASSWORD, labelKey: 'stepPassword' },
] as const;

export function ResetSteps({ current }: ResetStepsProps): JSX.Element {
  const t = useTranslations<'auth'>('auth');

  return (
    <ol
      aria-label={t('stepsLabel')}
      className="grid grid-cols-3 gap-2"
    >
      {STEPS.map(({ step, labelKey }) => (
        <li
          key={step}
          aria-current={step === current ? 'step' : undefined}
          className="flex flex-col gap-2"
        >
          <span
            aria-hidden="true"
            className={cn('h-1 rounded-full', step <= current ? 'bg-primary' : 'bg-border')}
          />
          <span className={cn('text-xs font-semibold', step === current ? 'text-foreground' : 'text-muted-foreground')}>
            {step}. {t(labelKey)}
          </span>
        </li>
      ))}
    </ol>
  );
}
