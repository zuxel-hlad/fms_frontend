import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { I18nProvider } from '@/app/i18n/i18n-provider';
import { useLocaleStore } from '@/shared/i18n';
import { LanguageSwitcher } from '@/shared/kit';

beforeEach(() => {
  useLocaleStore.setState(useLocaleStore.getInitialState());
});

test('switches the language and marks the current one', async () => {
  render(
    <I18nProvider>
      <LanguageSwitcher />
    </I18nProvider>,
  );
  const highlight = screen.getByRole('group', { name: 'Мова' }).firstElementChild;
  expect(highlight).not.toHaveClass('translate-x-full');
  expect(screen.getByRole('button', { name: 'UA' })).toHaveAttribute('aria-pressed', 'true');

  await userEvent.click(screen.getByRole('button', { name: 'EN' }));

  expect(useLocaleStore.getState().locale).toBe('en-US');
  expect(highlight).toHaveClass('translate-x-full');
  expect(screen.getByRole('group', { name: 'Language' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'EN' })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByRole('button', { name: 'UA' })).toHaveAttribute('aria-pressed', 'false');
});
