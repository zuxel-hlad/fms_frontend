import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { olena } from '@tests/client/fixtures';
import { renderWithProviders } from '@tests/providers';

import { updateClient } from '@/entities/client/api/client-api';
import { ClientFormDialog } from '@/pages/clients/ui/client-form-dialog';

vi.mock('@/entities/client/api/client-api', () => ({ updateClient: vi.fn() }));

test('names the client and cannot be closed while saving', async () => {
  const onClose = vi.fn();
  vi.mocked(updateClient).mockReturnValue(new Promise(() => {}));
  renderWithProviders(
    <ClientFormDialog
      isOpen
      client={olena}
      finalFocus={() => true}
      onClose={onClose}
    />,
  );
  expect(screen.getByRole('dialog', { name: 'Редагування · Олена' })).toBeInTheDocument();

  await userEvent.type(screen.getByLabelText('Ім’я'), 'а{Enter}');
  await waitFor(() => expect(screen.getByRole('button', { name: 'Закрити' })).toBeDisabled());
  await userEvent.keyboard('{Escape}');

  expect(onClose).not.toHaveBeenCalled();
});
