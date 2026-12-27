import './styles/index.css';

import { QueryClientProvider } from '@tanstack/react-query';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router/dom';

import { Toaster } from '@/shared/kit';

import { TokenProvider } from './auth/token-provider';
import { I18nProvider } from './i18n/i18n-provider';
import { queryClient } from './query-client';
import { router } from './router';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <I18nProvider>
      <QueryClientProvider client={queryClient}>
        <TokenProvider>
          <RouterProvider router={router} />
        </TokenProvider>
      </QueryClientProvider>
      <Toaster />
    </I18nProvider>
  </StrictMode>,
);
