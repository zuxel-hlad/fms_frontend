import { render, screen } from '@testing-library/react';
import { admin } from '@tests/session';

import { I18nProvider } from '@/app/i18n/i18n-provider';
import { ProfileCard } from '@/features/user/ui/profile-card';

test('shows who is signed in and the passed action', () => {
  render(
    <I18nProvider>
      <ProfileCard user={admin}>
        <button>Вийти</button>
      </ProfileCard>
    </I18nProvider>,
  );

  expect(screen.getByRole('heading', { level: 2, name: 'Марія Савчук' })).toBeInTheDocument();
  expect(screen.getByText('МС')).toBeInTheDocument();
  expect(screen.getByText('admin@hotbox.test')).toBeInTheDocument();
  expect(screen.getByText('Адміністратор')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Вийти' })).toBeInTheDocument();
});
