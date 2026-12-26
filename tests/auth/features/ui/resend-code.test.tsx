import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { I18nProvider } from '@/app/i18n/i18n-provider';
import { ResendCode } from '@/features/auth/ui/resend-code';

const onResend = vi.fn<() => void>();

const renderResend = (isAvailable: boolean): void => {
  render(
    <I18nProvider>
      <ResendCode
        timeLeft="0:42"
        isAvailable={isAvailable}
        isPending={false}
        onResend={onResend}
      />
    </I18nProvider>,
  );
};

test('counts down while a new code cannot be sent', async () => {
  renderResend(false);
  const button = screen.getByRole('button', { name: 'Надіслати повторно через 0:42' });

  await userEvent.click(button);

  expect(button).toHaveAttribute('aria-disabled', 'true');
  expect(onResend).not.toHaveBeenCalled();
});

test('sends a new code on request', async () => {
  renderResend(true);

  await userEvent.click(screen.getByRole('button', { name: 'Надіслати код повторно' }));

  expect(onResend).toHaveBeenCalledOnce();
});
