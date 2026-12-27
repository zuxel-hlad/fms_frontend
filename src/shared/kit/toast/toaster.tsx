import { Toast } from '@base-ui/react/toast';
import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { toastManager } from './show-toast';
import { ToastList } from './toast-list';

export function Toaster(): JSX.Element {
  const t = useTranslations<'kit'>('kit');

  return (
    <Toast.Provider toastManager={toastManager}>
      <Toast.Portal>
        <Toast.Viewport
          aria-label={t('notifications')}
          className="fixed inset-x-4 bottom-20 z-60 flex flex-col gap-3 outline-none sm:left-auto sm:w-90 lg:top-20 lg:bottom-auto"
        >
          <ToastList />
        </Toast.Viewport>
      </Toast.Portal>
    </Toast.Provider>
  );
}
