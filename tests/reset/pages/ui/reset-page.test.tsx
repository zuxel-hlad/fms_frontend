import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AxiosError, type AxiosResponse } from 'axios';
import { MemoryRouter } from 'react-router';

import { I18nProvider } from '@/app/i18n/i18n-provider';
import { resetPassword, sendResetCode } from '@/entities/auth/api/auth-api';
import { ResetPage } from '@/pages/reset';

vi.mock('@/entities/auth/api/auth-api', () => ({
  getAuthUser: vi.fn(),
  sendResetCode: vi.fn(),
  resetPassword: vi.fn(),
}));

const findHeading = (name: string): Promise<HTMLElement> => screen.findByRole('heading', { name });

const sendEmail = async (): Promise<void> => {
  await userEvent.type(screen.getByLabelText('Email'), 'admin@hotbox.test');
  await userEvent.click(screen.getByRole('button', { name: 'Надіслати код' }));
  await findHeading('Введіть код');
};

const confirmCode = async (): Promise<void> => {
  await userEvent.click(screen.getByRole('textbox', { name: 'Код з листа' }));
  await userEvent.paste('390724');
  await userEvent.click(screen.getByRole('button', { name: 'Підтвердити' }));
  await findHeading('Новий пароль');
};

const savePassword = async (): Promise<void> => {
  await userEvent.type(screen.getByLabelText('Новий пароль'), 'secret-password');
  await userEvent.type(screen.getByLabelText('Повторіть пароль'), 'secret-password');
  await userEvent.click(screen.getByRole('button', { name: 'Зберегти пароль' }));
};

test('goes through the steps and returns to a rejected code', async () => {
  vi.mocked(sendResetCode).mockResolvedValue();
  vi.mocked(resetPassword).mockRejectedValue(
    new AxiosError('rejected', undefined, undefined, undefined, { status: 422 } as AxiosResponse),
  );
  render(
    <I18nProvider>
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter>
          <ResetPage />
        </MemoryRouter>
      </QueryClientProvider>
    </I18nProvider>,
  );

  await sendEmail();
  expect(screen.getByText(/Ми надіслали код на admin@hotbox\.test/)).toBeInTheDocument();

  expect(screen.getByRole('textbox', { name: 'Код з листа' })).toHaveFocus();

  await confirmCode();
  expect(screen.getByLabelText('Новий пароль')).toHaveFocus();
  await savePassword();

  await findHeading('Введіть код');
  expect(resetPassword).toHaveBeenCalledWith({
    email: 'admin@hotbox.test',
    code: '390724',
    password: 'secret-password',
  });
  expect(screen.getByRole('alert')).toHaveTextContent('Код невірний або вже не діє');

  await userEvent.click(screen.getByRole('button', { name: 'Змінити email' }));
  expect(screen.getByLabelText('Email')).toHaveValue('admin@hotbox.test');
  expect(screen.getByLabelText('Email')).toHaveFocus();
});
