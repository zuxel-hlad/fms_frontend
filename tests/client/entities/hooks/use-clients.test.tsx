import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { andrii, createPagedClients, olena } from '@tests/client/fixtures';
import { renderWithProviders } from '@tests/providers';
import { type JSX, useState } from 'react';

import { type Client, useClients } from '@/entities/client';
import { getClients } from '@/entities/client/api/client-api';
import type { PagedData } from '@/shared/api';

vi.mock('@/entities/client/api/client-api', () => ({ getClients: vi.fn() }));

function Harness(): JSX.Element {
  const [page, setPage] = useState<number>(1);
  const { pagedClients, isClientsFailed, isPreviousClientsShown, reloadClients } = useClients({ page, pageSize: 8 });

  return (
    <>
      <output>{pagedClients?.content.map(({ username }) => username).join()}</output>
      {isClientsFailed && <p>failed</p>}
      {isPreviousClientsShown && <p>previous</p>}
      <button onClick={() => setPage(2)}>next</button>
      <button onClick={reloadClients}>reload</button>
    </>
  );
}

const press = (name: string): Promise<void> => userEvent.click(screen.getByRole('button', { name }));

test('keeps the previous page until the next one is loaded', async () => {
  let showNextPage: (nextPage: PagedData<Client>) => void = () => {};
  const nextPage = new Promise<PagedData<Client>>((resolve) => {
    showNextPage = resolve;
  });
  vi.mocked(getClients)
    .mockResolvedValueOnce(createPagedClients([olena], 1, 9))
    .mockReturnValueOnce(nextPage);
  renderWithProviders(<Harness />);
  expect(await screen.findByText('Олена')).toBeInTheDocument();

  await press('next');
  expect(screen.getByText('previous')).toBeInTheDocument();
  expect(screen.getByText('Олена')).toBeInTheDocument();

  showNextPage(createPagedClients([andrii], 2, 9));
  expect(await screen.findByText('Андрій')).toBeInTheDocument();
  expect(screen.queryByText('previous')).not.toBeInTheDocument();
});

test('fails without a list and recovers', async () => {
  vi.mocked(getClients)
    .mockRejectedValueOnce(new Error('offline'))
    .mockResolvedValueOnce(createPagedClients([olena]));
  renderWithProviders(<Harness />);
  expect(await screen.findByText('failed')).toBeInTheDocument();

  await press('reload');

  expect(await screen.findByText('Олена')).toBeInTheDocument();
  await waitFor(() => expect(screen.queryByText('failed')).not.toBeInTheDocument());
});
