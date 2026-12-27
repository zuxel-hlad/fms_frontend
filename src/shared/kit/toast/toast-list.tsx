import { Toast } from '@base-ui/react/toast';
import { Check, CircleAlert, X } from 'lucide-react';
import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { IconButton } from '@/shared/kit/icon-button';
import { cn } from '@/shared/lib/utils';

const TOAST_STYLES = {
  success: { Icon: Check, className: 'bg-success-soft text-success' },
  error: { Icon: CircleAlert, className: 'bg-destructive-soft text-destructive' },
};

export function ToastList(): JSX.Element[] {
  const t = useTranslations<'kit'>('kit');
  const { toasts } = Toast.useToastManager<object>();

  return toasts.map((toast) => {
    const { Icon, className } = TOAST_STYLES[toast.type as keyof typeof TOAST_STYLES];

    return (
      <Toast.Root
        key={toast.id}
        toast={toast}
        className="rounded-xl border bg-popover px-4 py-3.5 text-popover-foreground shadow-md transition-[opacity,translate] data-ending-style:opacity-0 data-limited:hidden data-starting-style:translate-y-4 data-starting-style:opacity-0 lg:data-starting-style:-translate-y-4"
      >
        <Toast.Content className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className={cn('flex size-8 shrink-0 items-center justify-center rounded-lg', className)}
          >
            <Icon className="size-4.5" />
          </span>
          <Toast.Title
            render={<p />}
            className="min-w-0 flex-1 text-[15px] font-bold wrap-anywhere"
          />
          <Toast.Close
            render={
              <IconButton
                variant="ghost"
                aria-label={t('close')}
                className="size-8 text-muted-foreground"
              />
            }
          >
            <X className="size-4" />
          </Toast.Close>
        </Toast.Content>
      </Toast.Root>
    );
  });
}
