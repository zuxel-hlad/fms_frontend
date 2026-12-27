import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { I18nProvider } from '@/app/i18n/i18n-provider';
import { Modal } from '@/shared/kit';

const onClose = vi.fn<() => void>();

const renderModal = (isLocked: boolean): void => {
  render(
    <I18nProvider>
      <Modal
        isOpen
        title="Settings"
        isLocked={isLocked}
        onClose={onClose}
      >
        <p>content</p>
      </Modal>
    </I18nProvider>,
  );
};

beforeEach(() => vi.clearAllMocks());

test('shows its content and asks to be closed', async () => {
  renderModal(false);
  expect(screen.getByRole('dialog', { name: 'Settings' })).toHaveTextContent('content');

  await userEvent.click(screen.getByRole('button', { name: 'Закрити' }));
  await userEvent.keyboard('{Escape}');

  expect(onClose).toHaveBeenCalledTimes(2);
});

test('stays open while locked', async () => {
  renderModal(true);

  expect(screen.getByRole('button', { name: 'Закрити' })).toBeDisabled();
  await userEvent.keyboard('{Escape}');

  expect(onClose).not.toHaveBeenCalled();
});
