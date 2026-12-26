import { act, render, screen } from '@testing-library/react';
import type { JSX } from 'react';
import { useTranslations } from 'use-intl';

import { I18nProvider } from '@/app/i18n/i18n-provider';
import { useLocaleStore } from '@/shared/i18n';

function Title(): JSX.Element {
  const t = useTranslations<'auth'>('auth');

  return <h1>{t('title')}</h1>;
}

afterEach(() => act(() => useLocaleStore.getState().setLocale('uk-UA')));

test('switches the texts and the page language together', () => {
  render(
    <I18nProvider>
      <Title />
    </I18nProvider>,
  );

  expect(screen.getByRole('heading')).toHaveTextContent('Вхід');
  expect(document.documentElement.lang).toBe('uk-UA');

  act(() => useLocaleStore.getState().setLocale('en-US'));

  expect(screen.getByRole('heading')).toHaveTextContent('Sign in');
  expect(document.documentElement.lang).toBe('en-US');
});
