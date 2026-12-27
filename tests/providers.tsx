import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import { AxiosError, type AxiosResponse } from 'axios';
import type { JSX, ReactNode } from 'react';
import { MemoryRouter } from 'react-router';

import { I18nProvider } from '@/app/i18n/i18n-provider';

export const createResponseError = (status: number, message: string | string[]): AxiosError =>
  new AxiosError('rejected', undefined, undefined, undefined, { status, data: { message } } as AxiosResponse);

interface TestProvidersProps {
  children: ReactNode;
}

export const renderWithProviders = (children: ReactNode, path = '/'): void => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

  function TestProviders({ children: content }: TestProvidersProps): JSX.Element {
    return (
      <I18nProvider>
        <QueryClientProvider client={client}>
          <MemoryRouter initialEntries={[path]}>{content}</MemoryRouter>
        </QueryClientProvider>
      </I18nProvider>
    );
  }

  render(children, { wrapper: TestProviders });
};
