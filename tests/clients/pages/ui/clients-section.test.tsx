import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { andrii, createPagedClients, indebtedClient, olena } from '@tests/client/fixtures';
import { createResponseError, renderWithProviders } from '@tests/providers';

import type { Client } from '@/entities/client';
import { createClient, getClients, updateClient } from '@/entities/client/api/client-api';
import type { ClientListParams } from '@/entities/client/model/types';
import { ClientsSection } from '@/pages/clients/ui/clients-section';
import type { PagedData } from '@/shared/api';

vi.mock('@/entities/client/api/client-api', () => ({
  createClient: vi.fn(),
  getClients: vi.fn(),
  updateClient: vi.fn(),
}));

vi.mock('@/shared/kit/toast', () => ({ showErrorToast: vi.fn(), showSuccessToast: vi.fn(), Toaster: vi.fn() }));

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(getClients).mockReset();
});

const lastRequest = (): ClientListParams | undefined => vi.mocked(getClients).mock.lastCall?.[0];

const getAddButton = (): HTMLElement => screen.getByRole('button', { name: 'Додати клієнта' });

const findRow = (name: RegExp): Promise<HTMLElement> => screen.findByRole('row', { name });

test('shows the loading, then the list with its range', async () => {
  vi.mocked(getClients).mockResolvedValue(createPagedClients([olena, andrii]));
  renderWithProviders(<ClientsSection />);

  expect(screen.getByRole('status', { name: 'Завантаження' })).toBeInTheDocument();
  expect(await findRow(/Олена/)).toBeInTheDocument();
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
  expect(screen.getByText(/1–2 з 2/)).toBeInTheDocument();
});

test('offers to load the list again after a failure', async () => {
  vi.mocked(getClients)
    .mockRejectedValueOnce(new Error('offline'))
    .mockResolvedValue(createPagedClients([olena]));
  renderWithProviders(<ClientsSection />);

  expect(await screen.findByRole('heading', { name: 'Не вдалося завантажити клієнтів' })).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'Спробувати ще раз' }));

  expect(await findRow(/Олена/)).toBeInTheDocument();
});

test('offers to add the first client and hides the filters', async () => {
  vi.mocked(getClients).mockResolvedValue(createPagedClients([]));
  renderWithProviders(<ClientsSection />);

  expect(await screen.findByRole('heading', { name: 'Клієнтів ще немає' })).toBeInTheDocument();
  expect(screen.queryByRole('search')).not.toBeInTheDocument();

  await userEvent.click(getAddButton());
  expect(await screen.findByRole('dialog', { name: 'Новий клієнт' })).toBeInTheDocument();
});

test('opens the next page with the same filters and dims the list until it is loaded', async () => {
  let showNextPage: (nextPage: PagedData<Client>) => void = () => {};
  const nextPage = new Promise<PagedData<Client>>((resolve) => {
    showNextPage = resolve;
  });
  vi.mocked(getClients)
    .mockResolvedValueOnce(createPagedClients([olena], 1, 9))
    .mockReturnValueOnce(nextPage);
  renderWithProviders(<ClientsSection />, '/clients?search=а');

  await userEvent.click(await screen.findByRole('link', { name: 'Наступна сторінка' }));

  expect(lastRequest()).toEqual({ search: 'а', page: 2, pageSize: 8 });
  expect(screen.getByRole('table')).toHaveAttribute('aria-busy', 'true');
  showNextPage(createPagedClients([andrii], 2, 9));
  expect(await findRow(/Андрій/)).toBeInTheDocument();
  expect(screen.getByRole('table')).toHaveAttribute('aria-busy', 'false');
});

test('opens the last page instead of a missing one', async () => {
  vi.mocked(getClients).mockImplementation(({ page }) =>
    Promise.resolve(createPagedClients(page === 2 ? [andrii] : [], page, 9)),
  );
  renderWithProviders(<ClientsSection />, '/clients?page=99');

  expect(await findRow(/Андрій/)).toBeInTheDocument();
  expect(screen.getByRole('link', { current: 'page' })).toHaveTextContent('2');
});

test('shows all clients again after an empty search is reset', async () => {
  vi.mocked(getClients).mockImplementation(({ search }) => Promise.resolve(createPagedClients(search ? [] : [olena])));
  renderWithProviders(<ClientsSection />, '/clients?search=суші');
  const heading = await screen.findByRole('heading', { name: 'Нікого не знайдено' });

  await userEvent.click(within(heading.closest('section') as HTMLElement).getByRole('button', { name: 'Скинути' }));

  expect(await findRow(/Олена/)).toBeInTheDocument();
  expect(screen.getByRole('searchbox', { name: 'Пошук' })).toHaveValue('');
  expect(getAddButton()).toHaveFocus();
});

test('shows a new client on the first page', async () => {
  vi.mocked(createClient).mockResolvedValue(olena);
  vi.mocked(getClients).mockImplementation(({ page }) =>
    Promise.resolve(createPagedClients(page === 1 ? [olena] : [andrii], page, 9)),
  );
  renderWithProviders(<ClientsSection />, '/clients?page=2&search=а');
  await findRow(/Андрій/);

  await userEvent.click(getAddButton());
  await userEvent.type(await screen.findByLabelText('Ім’я'), 'Олена');
  await userEvent.type(screen.getByLabelText('Email'), olena.email);
  await userEvent.type(screen.getByLabelText('Пароль'), 'secret-password{Enter}');

  expect(await findRow(/Олена/)).toBeInTheDocument();
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  expect(lastRequest()).toEqual({ page: 1, pageSize: 8 });
  await waitFor(() => expect(getAddButton()).toHaveFocus());
});

test('edits a client and keeps the focus on the page when the client leaves the list', async () => {
  vi.mocked(getClients)
    .mockResolvedValueOnce(createPagedClients([olena, andrii]))
    .mockResolvedValue(createPagedClients([andrii]));
  vi.mocked(updateClient).mockResolvedValue(olena);
  renderWithProviders(<ClientsSection />, '/clients?search=о');

  await userEvent.click(await screen.findByRole('button', { name: 'Редагувати клієнта «Олена»' }));
  await userEvent.type(await screen.findByLabelText('Бонуси'), '0{Enter}');

  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  expect(updateClient).toHaveBeenCalledExactlyOnceWith(olena.id, { bonuses: 12500, expectedBonuses: olena.bonuses });
  expect(screen.queryByRole('row', { name: /Олена/ })).not.toBeInTheDocument();
  expect(lastRequest()).toEqual({ search: 'о', page: 1, pageSize: 8 });
  await waitFor(() => expect(getAddButton()).toHaveFocus());
});

test('opens the client with the current balance after the bonuses were changed meanwhile', async () => {
  const editButton = { name: 'Редагувати клієнта «Олена»' };
  vi.mocked(getClients)
    .mockResolvedValueOnce(createPagedClients([olena]))
    .mockResolvedValue(createPagedClients([indebtedClient]));
  vi.mocked(updateClient).mockRejectedValue(createResponseError(409, 'Bonuses have been changed'));
  renderWithProviders(<ClientsSection />);

  await userEvent.click(await screen.findByRole('button', editButton));
  await userEvent.type(await screen.findByLabelText('Бонуси'), '0{Enter}');
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  await userEvent.click(screen.getByRole('button', editButton));

  expect(await screen.findByLabelText('Бонуси')).toHaveValue('-50');
});
