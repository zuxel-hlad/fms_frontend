import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { admin } from '@tests/session';
import { MemoryRouter } from 'react-router';

import { I18nProvider } from '@/app/i18n/i18n-provider';
import { LOGGED_IN_USER_QUERY_KEY } from '@/entities/user';
import { updatePersonalData } from '@/entities/user/api/user-api';
import { ProfilePage } from '@/pages/profile';

vi.mock('@/entities/user/api/user-api', () => ({ getAuthUser: vi.fn(), updatePersonalData: vi.fn() }));

const renderPage = (): QueryClient => {
  const client = new QueryClient();
  client.setQueryData([LOGGED_IN_USER_QUERY_KEY], admin);

  render(
    <I18nProvider>
      <QueryClientProvider client={client}>
        <MemoryRouter>
          <ProfilePage />
        </MemoryRouter>
      </QueryClientProvider>
    </I18nProvider>,
  );

  return client;
};

test('shows the account, its data, security and logout', () => {
  renderPage();

  expect(screen.getByRole('heading', { name: 'Марія Савчук' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Особисті дані' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Безпека' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Вийти' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Марія Савчук' })).toAppearBefore(
    screen.getByRole('heading', { name: 'Особисті дані' }),
  );
  expect(screen.getByRole('button', { name: 'Вийти' })).toAppearBefore(
    screen.getByRole('heading', { name: 'Особисті дані' }),
  );
});

test('shows the saved name in the account card', async () => {
  vi.mocked(updatePersonalData).mockResolvedValue({ ...admin, firstName: 'Олена' });
  renderPage();

  await userEvent.clear(screen.getByLabelText('Ім’я'));
  await userEvent.type(screen.getByLabelText('Ім’я'), 'Олена');
  await userEvent.click(screen.getByRole('button', { name: 'Зберегти' }));

  expect(await screen.findByRole('heading', { name: 'Олена Савчук' })).toBeInTheDocument();
  expect(screen.getByText('ОС')).toBeInTheDocument();
});

test('takes an account that changed elsewhere and keeps what was typed', async () => {
  const client = renderPage();
  const firstName = screen.getByLabelText('Ім’я');
  const phone = screen.getByLabelText('Телефон');

  await userEvent.clear(phone);
  await userEvent.type(phone, '+380501234567');
  act(() => {
    client.setQueryData([LOGGED_IN_USER_QUERY_KEY], { ...admin, firstName: 'Олена', phone: '+380671112233' });
  });

  await waitFor(() => expect(firstName).toHaveValue('Олена'));
  expect(phone).toHaveValue('+380501234567');

  await userEvent.click(screen.getByRole('button', { name: 'Скасувати' }));

  expect(firstName).toHaveValue('Олена');
  expect(phone).toHaveValue('+380671112233');
  expect(screen.getByRole('button', { name: 'Зберегти' })).toBeDisabled();
});
