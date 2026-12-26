import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AxiosError, type AxiosResponse } from 'axios';
import { MemoryRouter } from 'react-router';

import { I18nProvider } from '@/app/i18n/i18n-provider';
import { sendResetCode } from '@/entities/auth/api/auth-api';
import { ResetCodeForm } from '@/features/auth';

vi.mock('@/entities/auth/api/auth-api', () => ({
  getAuthUser: vi.fn(),
  sendResetCode: vi.fn(),
  resetPassword: vi.fn(),
}));

const onConfirm = vi.fn<(code: string) => void>();
const onChangeEmail = vi.fn<() => void>();

const renderForm = (isCodeRejected = false): void => {
  render(
    <I18nProvider>
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter>
          <ResetCodeForm
            email="admin@hotbox.test"
            isCodeRejected={isCodeRejected}
            onConfirm={onConfirm}
            onChangeEmail={onChangeEmail}
          />
        </MemoryRouter>
      </QueryClientProvider>
    </I18nProvider>,
  );
};

const enterCode = async (code: string): Promise<void> => {
  await userEvent.click(screen.getByRole('textbox', { name: 'Код з листа' }));
  await userEvent.paste(code);
};

const confirmButton = (): HTMLElement => screen.getByRole('button', { name: 'Підтвердити' });

afterEach(() => {
  vi.useRealTimers();
  vi.resetAllMocks();
});

test('confirms only a complete code', async () => {
  renderForm();

  await enterCode('39072');
  expect(confirmButton()).toBeDisabled();

  await enterCode('390724');
  await userEvent.click(confirmButton());

  expect(onConfirm).toHaveBeenCalledWith('390724');
});

const resendButton = (): HTMLElement => screen.getByRole('button', { name: /^Надіслати (код )?повторно/ });

test('allows a new code only after a minute', () => {
  vi.useFakeTimers();
  renderForm();

  act(() => vi.advanceTimersByTime(59_000));
  expect(resendButton()).toHaveAccessibleName('Надіслати повторно через 0:01');
  expect(resendButton()).toHaveAttribute('aria-disabled', 'true');

  act(() => vi.advanceTimersByTime(1000));
  expect(resendButton()).toHaveAccessibleName('Надіслати код повторно');
  expect(resendButton()).toHaveAttribute('aria-disabled', 'false');
});

test('counts the time spent away from the page', () => {
  vi.useFakeTimers();
  renderForm();

  vi.setSystemTime(Date.now() + 59_000);
  act(() => vi.advanceTimersByTime(1000));

  expect(resendButton()).toHaveAccessibleName('Надіслати код повторно');
});

test('explains a rejected code until a new one is sent', async () => {
  vi.mocked(sendResetCode).mockResolvedValue();
  renderForm(true);

  expect(screen.getByRole('alert')).toHaveTextContent('Код невірний або вже не діє');

  await userEvent.click(resendButton());

  expect(await screen.findByText('Надіслати повторно через 1:00')).toHaveFocus();
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

test('goes back to the email', async () => {
  renderForm();

  await userEvent.click(screen.getByRole('button', { name: 'Змінити email' }));

  expect(onChangeEmail).toHaveBeenCalledOnce();
});

test('explains a failed resend', async () => {
  vi.mocked(sendResetCode).mockRejectedValue(
    new AxiosError('rejected', undefined, undefined, undefined, { status: 429 } as AxiosResponse),
  );
  renderForm(true);

  await userEvent.click(screen.getByRole('button', { name: 'Надіслати код повторно' }));

  expect(await screen.findByText('Забагато спроб, спробуйте пізніше')).toBeInTheDocument();
  expect(resendButton()).toHaveAttribute('aria-disabled', 'false');
});
