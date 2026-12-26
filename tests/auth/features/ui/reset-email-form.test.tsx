import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AxiosError, type AxiosResponse } from 'axios';
import { MemoryRouter } from 'react-router';

import { I18nProvider } from '@/app/i18n/i18n-provider';
import { sendResetCode } from '@/entities/auth/api/auth-api';
import { ResetEmailForm } from '@/features/auth';

vi.mock('@/entities/auth/api/auth-api', () => ({
  getAuthUser: vi.fn(),
  sendResetCode: vi.fn(),
  resetPassword: vi.fn(),
}));

const onSent = vi.fn<(email: string) => void>();

const rejection = (status: number): AxiosError =>
  new AxiosError('rejected', undefined, undefined, undefined, { status } as AxiosResponse);

const renderForm = (): void => {
  render(
    <I18nProvider>
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter>
          <ResetEmailForm
            defaultEmail=""
            onSent={onSent}
          />
        </MemoryRouter>
      </QueryClientProvider>
    </I18nProvider>,
  );
};

const submit = async (email: string): Promise<void> => {
  await userEvent.type(screen.getByLabelText('Email'), email);
  await userEvent.click(screen.getByRole('button', { name: 'Надіслати код' }));
};

afterEach(() => vi.resetAllMocks());

test('sends the code and reports the email', async () => {
  vi.mocked(sendResetCode).mockResolvedValue();
  renderForm();

  await submit('admin@hotbox.test');

  await waitFor(() => expect(onSent).toHaveBeenCalledWith('admin@hotbox.test'));
  expect(vi.mocked(sendResetCode).mock.calls[0]?.[0]).toEqual({ email: 'admin@hotbox.test' });
});

test('does not send an invalid email', async () => {
  renderForm();

  await submit('admin');

  expect(screen.getByLabelText('Email')).toHaveAccessibleDescription('Некоректний email');
  expect(sendResetCode).not.toHaveBeenCalled();
});

test.each([
  [422, 'Акаунт з таким email не знайдено'],
  [429, 'Забагато спроб, спробуйте пізніше'],
  [500, 'Щось пішло не так'],
])('explains a %i answer', async (status, message) => {
  vi.mocked(sendResetCode).mockRejectedValue(rejection(status));
  renderForm();

  await submit('admin@hotbox.test');

  expect(await screen.findByRole('alert')).toHaveTextContent(message);
  expect(onSent).not.toHaveBeenCalled();
});
