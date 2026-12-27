import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { I18nProvider } from '@/app/i18n/i18n-provider';
import { ConfirmDialog } from '@/shared/kit';

const onConfirm = vi.fn<() => void>();
const onClose = vi.fn<() => void>();

const renderDialog = (isPending: boolean): void => {
  render(
    <I18nProvider>
      <ConfirmDialog
        isOpen
        title="Delete it?"
        text="Forever"
        confirmLabel="Delete"
        isPending={isPending}
        onConfirm={onConfirm}
        onClose={onClose}
      />
    </I18nProvider>,
  );
};

beforeEach(() => vi.clearAllMocks());

test('separates the confirmation from the cancellation', async () => {
  renderDialog(false);
  expect(screen.getByRole('alertdialog', { name: 'Delete it?' })).toHaveAccessibleDescription('Forever');

  await userEvent.click(screen.getByRole('button', { name: 'Скасувати' }));
  expect(onClose).toHaveBeenCalledOnce();
  expect(onConfirm).not.toHaveBeenCalled();

  await userEvent.click(screen.getByRole('button', { name: 'Delete' }));
  expect(onConfirm).toHaveBeenCalledOnce();
});

test('cannot be closed or confirmed again while pending', async () => {
  renderDialog(true);

  expect(screen.getByRole('button', { name: 'Скасувати' })).toBeDisabled();
  await userEvent.click(screen.getByRole('button', { name: 'Delete' }));
  await userEvent.keyboard('{Escape}');

  expect(onConfirm).not.toHaveBeenCalled();
  expect(onClose).not.toHaveBeenCalled();
});
