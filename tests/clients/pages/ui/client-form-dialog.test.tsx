import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { olena } from '@tests/client/fixtures';
import { renderWithProviders } from '@tests/providers';

import type { Client } from '@/entities/client';
import { updateClient } from '@/entities/client/api/client-api';
import { ClientFormDialog } from '@/pages/clients/ui/client-form-dialog';

vi.mock('@/entities/client/api/client-api', () => ({ createClient: vi.fn(), updateClient: vi.fn() }));

const onClose = vi.fn<() => void>();

const renderDialog = (client?: Client): void =>
  renderWithProviders(
    <ClientFormDialog
      isOpen
      client={client}
      finalFocus={() => true}
      onSaved={vi.fn()}
      onClose={onClose}
    />,
  );

beforeEach(() => {
  vi.clearAllMocks();
});

test('names the new client dialog and closes it', async () => {
  renderDialog();
  expect(screen.getByRole('dialog', { name: 'Новий клієнт' })).toBeInTheDocument();

  await userEvent.click(screen.getByRole('button', { name: 'Скасувати' }));

  expect(onClose).toHaveBeenCalledOnce();
});

test('names the client and cannot be closed while saving', async () => {
  vi.mocked(updateClient).mockReturnValue(new Promise(() => {}));
  renderDialog(olena);
  expect(screen.getByRole('dialog', { name: 'Редагування · Олена' })).toBeInTheDocument();

  await userEvent.type(screen.getByLabelText('Ім’я'), 'а{Enter}');
  await waitFor(() => expect(screen.getByRole('button', { name: 'Закрити' })).toBeDisabled());
  await userEvent.keyboard('{Escape}');

  expect(onClose).not.toHaveBeenCalled();
});
