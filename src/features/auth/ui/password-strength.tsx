import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { PASSWORD_MIN_LENGTH, PasswordStrengthLevel } from '@/entities/auth';
import { cn } from '@/shared/lib/utils';

interface PasswordStrengthProps {
  level: PasswordStrengthLevel;
  length: number;
}

const SEGMENTS = [
  PasswordStrengthLevel.WEAK,
  PasswordStrengthLevel.FAIR,
  PasswordStrengthLevel.GOOD,
  PasswordStrengthLevel.STRONG,
];

const STRENGTH_STYLES = {
  [PasswordStrengthLevel.EMPTY]: { color: 'bg-border', textKey: undefined },
  [PasswordStrengthLevel.WEAK]: { color: 'bg-destructive', textKey: 'strengthWeak' },
  [PasswordStrengthLevel.FAIR]: { color: 'bg-warning-line', textKey: 'strengthFair' },
  [PasswordStrengthLevel.GOOD]: { color: 'bg-success', textKey: 'strengthGood' },
  [PasswordStrengthLevel.STRONG]: { color: 'bg-success', textKey: 'strengthStrong' },
} as const;

export function PasswordStrength({ level, length }: PasswordStrengthProps): JSX.Element {
  const t = useTranslations<'auth'>('auth');
  const { color, textKey } = STRENGTH_STYLES[level];

  return (
    <div className="flex flex-col gap-1.5">
      <div
        aria-hidden="true"
        className="grid grid-cols-4 gap-1"
      >
        {SEGMENTS.map((segment) => (
          <span
            key={segment}
            className={cn('h-1 rounded-full', segment <= level ? color : 'bg-border')}
          />
        ))}
      </div>
      <p
        aria-live="polite"
        className="min-h-4 text-xs text-muted-foreground"
      >
        {textKey && t(textKey, { length, min: PASSWORD_MIN_LENGTH })}
      </p>
    </div>
  );
}
