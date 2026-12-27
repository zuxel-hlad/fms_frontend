import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createPagedPizzas, diablo, pepperoni } from '@tests/pizza/fixtures';
import { renderWithProviders } from '@tests/providers';
import { type JSX, useState } from 'react';

import { type Pizza, usePizzas } from '@/entities/pizza';
import { getPizzas } from '@/entities/pizza/api/pizza-api';
import type { PagedData } from '@/shared/api';

vi.mock('@/entities/pizza/api/pizza-api', () => ({ getPizzas: vi.fn() }));

function Harness(): JSX.Element {
  const [page, setPage] = useState<number>(1);
  const { pagedPizzas, isPizzasFailed, isPreviousPizzasShown, reloadPizzas } = usePizzas({ page, pageSize: 8 });

  return (
    <>
      <output>{pagedPizzas?.content.map(({ nameUa }) => nameUa).join()}</output>
      {isPizzasFailed && <p>failed</p>}
      {isPreviousPizzasShown && <p>previous</p>}
      <button onClick={() => setPage(2)}>next</button>
      <button onClick={reloadPizzas}>reload</button>
    </>
  );
}

const press = (name: string): Promise<void> => userEvent.click(screen.getByRole('button', { name }));

test('keeps the previous page until the next one is loaded', async () => {
  let showNextPage: (nextPage: PagedData<Pizza>) => void = () => {};
  const nextPage = new Promise<PagedData<Pizza>>((resolve) => {
    showNextPage = resolve;
  });
  vi.mocked(getPizzas)
    .mockResolvedValueOnce(createPagedPizzas([pepperoni], 1, 9))
    .mockReturnValueOnce(nextPage);
  renderWithProviders(<Harness />);
  expect(await screen.findByText('Пепероні')).toBeInTheDocument();

  await press('next');
  expect(screen.getByText('previous')).toBeInTheDocument();
  expect(screen.getByText('Пепероні')).toBeInTheDocument();

  showNextPage(createPagedPizzas([diablo], 2, 9));
  expect(await screen.findByText('Діабло')).toBeInTheDocument();
  expect(screen.queryByText('previous')).not.toBeInTheDocument();
});

test('fails without a list and recovers', async () => {
  vi.mocked(getPizzas)
    .mockRejectedValueOnce(new Error('offline'))
    .mockResolvedValueOnce(createPagedPizzas([pepperoni]));
  renderWithProviders(<Harness />);
  expect(await screen.findByText('failed')).toBeInTheDocument();

  await press('reload');

  expect(await screen.findByText('Пепероні')).toBeInTheDocument();
  await waitFor(() => expect(screen.queryByText('failed')).not.toBeInTheDocument());
});
