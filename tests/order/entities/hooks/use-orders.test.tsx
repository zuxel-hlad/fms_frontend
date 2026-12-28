import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createPagedOrders, paidOrder, pendingOrder } from '@tests/order/fixtures';
import { renderWithProviders } from '@tests/providers';
import { type JSX, useState } from 'react';

import { type Order, useOrders } from '@/entities/order';
import { getOrders } from '@/entities/order/api/order-api';
import type { PagedData } from '@/shared/api';

vi.mock('@/entities/order/api/order-api', () => ({ getOrders: vi.fn() }));

function Harness(): JSX.Element {
  const [page, setPage] = useState<number>(1);
  const { pagedOrders, isOrdersFailed, isPreviousOrdersShown, reloadOrders } = useOrders({ page, pageSize: 8 });

  return (
    <>
      <output>{pagedOrders?.content.map(({ username }) => username).join()}</output>
      {isOrdersFailed && <p>failed</p>}
      {isPreviousOrdersShown && <p>previous</p>}
      <button onClick={() => setPage(2)}>next</button>
      <button onClick={reloadOrders}>reload</button>
    </>
  );
}

const press = (name: string): Promise<void> => userEvent.click(screen.getByRole('button', { name }));

test('keeps the previous page until the next one is loaded', async () => {
  let showNextPage: (nextPage: PagedData<Order>) => void = () => {};
  const nextPage = new Promise<PagedData<Order>>((resolve) => {
    showNextPage = resolve;
  });
  vi.mocked(getOrders)
    .mockResolvedValueOnce(createPagedOrders([paidOrder], 1, 9))
    .mockReturnValueOnce(nextPage);
  renderWithProviders(<Harness />);
  expect(await screen.findByText('Олена Коваль')).toBeInTheDocument();

  await press('next');
  expect(screen.getByText('previous')).toBeInTheDocument();
  expect(screen.getByText('Олена Коваль')).toBeInTheDocument();

  showNextPage(createPagedOrders([pendingOrder], 2, 9));
  expect(await screen.findByText('Андрій')).toBeInTheDocument();
  expect(screen.queryByText('previous')).not.toBeInTheDocument();
});

test('fails without a list and recovers', async () => {
  vi.mocked(getOrders)
    .mockRejectedValueOnce(new Error('offline'))
    .mockResolvedValueOnce(createPagedOrders([paidOrder]));
  renderWithProviders(<Harness />);
  expect(await screen.findByText('failed')).toBeInTheDocument();

  await press('reload');

  expect(await screen.findByText('Олена Коваль')).toBeInTheDocument();
  await waitFor(() => expect(screen.queryByText('failed')).not.toBeInTheDocument());
});
