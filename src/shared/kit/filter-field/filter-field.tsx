import { type LucideIcon, X } from 'lucide-react';
import { type ChangeEvent, type JSX, type KeyboardEvent, useId, useRef } from 'react';
import { useTranslations } from 'use-intl';

import { IconButton } from '@/shared/kit/icon-button';
import { cn } from '@/shared/lib/utils';
import { Input } from '@/shared/ui/input';

import { useDelayedText } from './use-delayed-text';

const INTEGER_MAX_LENGTH = 9;

const APPLY_KEYS = ['Enter', 'Escape'];

const keepInteger = (text: string): string => text.replace(/\D/g, '').replace(/^0+/, '');

interface FilterFieldProps {
  label: string;
  value: string;
  icon?: LucideIcon;
  placeholder?: string;
  isInteger?: boolean;
  className?: string;
  onApply: (value: string) => void;
}

export function FilterField({
  label,
  value,
  icon: Icon,
  placeholder,
  isInteger = false,
  className,
  onApply,
}: FilterFieldProps): JSX.Element {
  const t = useTranslations<'kit'>('kit');
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const { text, setText, applyText, clearText } = useDelayedText(value, onApply);

  const changeText = ({ target }: ChangeEvent<HTMLInputElement>): void =>
    setText(isInteger ? keepInteger(target.value) : target.value);

  const clearField = (): void => {
    clearText();
    inputRef.current?.focus();
  };

  const applyOnKey = ({ key }: KeyboardEvent): void => {
    if (APPLY_KEYS.includes(key)) {
      applyText();
    }
  };

  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      <label
        htmlFor={id}
        className="text-xs font-semibold text-subtle-foreground"
      >
        {label}
      </label>
      <div className="relative">
        {Icon && (
          <Icon
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4.5 -translate-y-1/2 text-muted-foreground"
          />
        )}
        <Input
          ref={inputRef}
          id={id}
          type={isInteger ? 'text' : 'search'}
          inputMode={isInteger ? 'numeric' : undefined}
          maxLength={isInteger ? INTEGER_MAX_LENGTH : undefined}
          autoComplete="off"
          placeholder={placeholder}
          value={text}
          onChange={changeText}
          onBlur={applyText}
          onKeyDown={applyOnKey}
          className={cn(
            'h-11 rounded-xl bg-card px-3 dark:bg-card [&::-webkit-search-cancel-button]:hidden',
            Icon && 'pl-10',
            text && 'pr-11',
          )}
        />
        {text && (
          <IconButton
            variant="ghost"
            size="sm"
            aria-label={t('clearField', { label })}
            className="absolute top-0.5 right-0.5 rounded-xl text-muted-foreground"
            onClick={clearField}
          >
            <X />
          </IconButton>
        )}
      </div>
    </div>
  );
}
