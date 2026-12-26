import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IntlProvider } from 'use-intl';

import { kitUA, ThemeToggle } from '@/shared/kit';
import { useThemeStore } from '@/shared/theme';

beforeEach(() => {
  useThemeStore.setState({ theme: 'light' });
});

test('switches the theme there and back', async () => {
  render(
    <IntlProvider
      locale="uk-UA"
      messages={kitUA}
    >
      <ThemeToggle size="sm" />
    </IntlProvider>,
  );
  expect(screen.getByRole('button')).toHaveClass('size-10');

  await userEvent.click(screen.getByRole('button', { name: 'Увімкнути темну тему' }));
  expect(document.documentElement).toHaveClass('dark');

  await userEvent.click(screen.getByRole('button', { name: 'Увімкнути світлу тему' }));
  expect(document.documentElement).not.toHaveClass('dark');
});
