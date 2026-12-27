import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import { AxiosError, type AxiosResponse } from 'axios';
import type { JSX, ReactNode } from 'react';

import { I18nProvider } from '@/app/i18n/i18n-provider';
import type { ExtraIngredient } from '@/entities/extra-ingredient';

export const bacon: ExtraIngredient = { id: 1, nameUa: 'Бекон', nameEn: 'Bacon', calories: 160, price: 45 };

export const olives: ExtraIngredient = { id: 2, nameUa: 'Оливки', nameEn: 'Olives', calories: 40, price: 25 };

export const createResponseError = (status: number, message: string | string[]): AxiosError =>
  new AxiosError('rejected', undefined, undefined, undefined, { status, data: { message } } as AxiosResponse);

interface TestProvidersProps {
  children: ReactNode;
}

export const renderWithProviders = (children: ReactNode): void => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

  function TestProviders({ children: content }: TestProvidersProps): JSX.Element {
    return (
      <I18nProvider>
        <QueryClientProvider client={client}>{content}</QueryClientProvider>
      </I18nProvider>
    );
  }

  render(children, { wrapper: TestProviders });
};
