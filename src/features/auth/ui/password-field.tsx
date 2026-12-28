import { Eye, EyeOff, Lock } from 'lucide-react';
import { type JSX, useState } from 'react';
import { useTranslations } from 'use-intl';

import { FormField, type FormFieldProps, IconButton } from '@/shared/kit';

type PasswordFieldProps = Omit<FormFieldProps, 'type' | 'icon' | 'trailing'>;

export function PasswordField(props: PasswordFieldProps): JSX.Element {
  const t = useTranslations<'auth'>('auth');
  const [isVisible, setIsVisible] = useState<boolean>(false);

  return (
    <FormField
      {...props}
      type={isVisible ? 'text' : 'password'}
      placeholder="********"
      spellCheck={false}
      autoCapitalize="none"
      icon={Lock}
      trailing={
        <IconButton
          variant="ghost"
          size="sm"
          className="text-muted-foreground"
          aria-label={t(isVisible ? 'hidePassword' : 'showPassword')}
          onClick={() => setIsVisible((prev) => !prev)}
        >
          {isVisible ? <EyeOff /> : <Eye />}
        </IconButton>
      }
    />
  );
}
