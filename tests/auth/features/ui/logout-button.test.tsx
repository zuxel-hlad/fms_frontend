import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { signIn } from '@tests/session';
import { MemoryRouter } from 'react-router';

import { I18nProvider } from '@/app/i18n/i18n-provider';
import { LogoutButton } from '@/features/auth';
import { getRefreshToken, removeTokens } from '@/shared/api';

const renderButton = (): void => {
  render(
    <I18nProvider>
      <MemoryRouter>
        <LogoutButton />
      </MemoryRouter>
    </I18nProvider>,
  );
};

afterEach(() => {
  removeTokens();
});

test('is hidden for a signed out user', () => {
  renderButton();

  expect(screen.queryByRole('button', { name: 'Вийти' })).not.toBeInTheDocument();
});

test('removes the tokens', async () => {
  signIn();
  renderButton();

  await userEvent.click(screen.getByRole('button', { name: 'Вийти' }));

  expect(getRefreshToken()).toBeUndefined();
});
