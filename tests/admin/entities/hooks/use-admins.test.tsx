import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createPagedAdmins, olena } from '@tests/admin/fixtures';
import { renderWithProviders } from '@tests/providers';
import { admin } from '@tests/session';
import { type JSX, useState } from 'react';

import { type Admin, useAdmins } from '@/entities/admin';
import { getAdmins } from '@/entities/admin/api/admin-api';
import type { PagedData } from '@/shared/api';

vi.mock('@/entities/admin/api/admin-api', () => ({ getAdmins: vi.fn() }));

function Harness(): JSX.Element {
  const [page, setPage] = useState<number>(1);
  const { pagedAdmins, isAdminsFailed, isPreviousAdminsShown, reloadAdmins } = useAdmins({ page, pageSize: 8 });

  return (
    <>
      <output>{pagedAdmins?.content.map(({ firstName }) => firstName).join()}</output>
      {isAdminsFailed && <p>failed</p>}
      {isPreviousAdminsShown && <p>previous</p>}
      <button onClick={() => setPage(2)}>next</button>
      <button onClick={reloadAdmins}>reload</button>
    </>
  );
}

const press = (name: string): Promise<void> => userEvent.click(screen.getByRole('button', { name }));

test('keeps the previous page until the next one is loaded', async () => {
  let showNextPage: (nextPage: PagedData<Admin>) => void = () => {};
  const nextPage = new Promise<PagedData<Admin>>((resolve) => {
    showNextPage = resolve;
  });
  vi.mocked(getAdmins)
    .mockResolvedValueOnce(createPagedAdmins([olena], 1, 9))
    .mockReturnValueOnce(nextPage);
  renderWithProviders(<Harness />);
  expect(await screen.findByText('Олена')).toBeInTheDocument();

  await press('next');
  expect(screen.getByText('previous')).toBeInTheDocument();
  expect(screen.getByText('Олена')).toBeInTheDocument();

  showNextPage(createPagedAdmins([admin], 2, 9));
  expect(await screen.findByText('Марія')).toBeInTheDocument();
  expect(screen.queryByText('previous')).not.toBeInTheDocument();
});

test('fails without a list and recovers', async () => {
  vi.mocked(getAdmins)
    .mockRejectedValueOnce(new Error('offline'))
    .mockResolvedValueOnce(createPagedAdmins([olena]));
  renderWithProviders(<Harness />);
  expect(await screen.findByText('failed')).toBeInTheDocument();

  await press('reload');

  expect(await screen.findByText('Олена')).toBeInTheDocument();
  await waitFor(() => expect(screen.queryByText('failed')).not.toBeInTheDocument());
});
