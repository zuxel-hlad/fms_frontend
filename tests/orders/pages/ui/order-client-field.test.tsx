import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { andrii, createPagedClients, olena } from '@tests/client/fixtures';
import { renderWithProviders } from '@tests/providers';

import type { Client } from '@/entities/client';
import { getClients } from '@/entities/client/api/client-api';
import { OrderClientField } from '@/pages/orders/ui/order-client-field';
import type { PagedData } from '@/shared/api';

vi.mock('@/entities/client/api/client-api', () => ({ getClients: vi.fn() }));

const onSelect = vi.fn();

const renderField = (): void =>
  renderWithProviders(
    <OrderClientField
      isDisabled={false}
      onSelect={onSelect}
    />,
  );

test('searches the clients on the server and reports the chosen one', async () => {
  vi.mocked(getClients).mockImplementation(({ search }) =>
    Promise.resolve(createPagedClients(search ? [olena] : [andrii])),
  );
  renderField();

  await userEvent.type(screen.getByRole('combobox', { name: 'Клієнт' }), '(067) 123');
  await userEvent.click(await screen.findByRole('option', { name: /Олена/ }));

  expect(getClients).toHaveBeenCalledWith({ search: '067123', page: 1, pageSize: 8 });
  expect(onSelect).toHaveBeenCalledExactlyOnceWith(olena);
});

test('says that the clients could not be loaded', async () => {
  vi.mocked(getClients).mockRejectedValue(new Error('offline'));
  renderField();

  await userEvent.click(screen.getByRole('combobox', { name: 'Клієнт' }));

  await waitFor(() => expect(screen.getByText('Не вдалося завантажити клієнтів')).toBeInTheDocument());
});

test('says that the search is still running instead of the previous empty answer', async () => {
  let showClients: (clients: PagedData<Client>) => void = () => {};
  const foundClients = new Promise<PagedData<Client>>((resolve) => {
    showClients = resolve;
  });
  vi.mocked(getClients).mockImplementation(({ search }) =>
    search === 'Ол' ? foundClients : Promise.resolve(createPagedClients([])),
  );
  renderField();
  const field = screen.getByRole('combobox', { name: 'Клієнт' });

  await userEvent.type(field, 'zz');
  expect(await screen.findByText('Нікого не знайдено')).toBeInTheDocument();

  await userEvent.type(field, '{Backspace}{Backspace}Ол');
  expect(screen.getByText('Завантаження')).toBeInTheDocument();
  await waitFor(() => expect(getClients).toHaveBeenLastCalledWith({ search: 'Ол', page: 1, pageSize: 8 }));
  expect(screen.getByText('Завантаження')).toBeInTheDocument();

  showClients(createPagedClients([olena]));
  expect(await screen.findByRole('option', { name: /Олена/ })).toBeInTheDocument();
});
