import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { andrii, indebtedClient, olena } from '@tests/client/fixtures';
import { renderWithProviders } from '@tests/providers';

import type { Client } from '@/entities/client';
import { ClientRow } from '@/pages/clients/ui/client-row';

const onEdit = vi.fn();

const renderRow = (client: Client): void =>
  renderWithProviders(
    <table>
      <tbody>
        <ClientRow
          client={client}
          onEdit={onEdit}
        />
      </tbody>
    </table>,
  );

test('shows the contacts and bonuses and offers to edit the client', async () => {
  renderRow(olena);

  expect(screen.getAllByRole('link', { name: olena.email })[0]).toHaveAttribute('href', 'mailto:olena@hotbox.test');
  expect(screen.getAllByRole('link', { name: olena.phone })[0]).toHaveAttribute('href', 'tel:+380671234567');
  expect(screen.getAllByRole('cell')[3].textContent).toMatch(/^1\s250$/);

  await userEvent.click(screen.getByRole('button', { name: 'Редагувати клієнта «Олена»' }));
  expect(onEdit).toHaveBeenCalledExactlyOnceWith(olena);
});

test('shows no phone link without a phone', () => {
  renderRow(andrii);

  screen.getAllByRole('link').forEach((link) => expect(link).toHaveTextContent(andrii.email));
});

test('shows a negative balance in the column and under the name', () => {
  renderRow(indebtedClient);

  expect(screen.getAllByRole('cell')[3]).toHaveTextContent(/^-50$/);
  expect(screen.getByText('-50 бон.')).toBeInTheDocument();
});
