import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createPagedPizzas, diablo, pepperoni } from '@tests/pizza/fixtures';
import { renderWithProviders } from '@tests/providers';

import type { Pizza } from '@/entities/pizza';
import { createPizza, deletePizza, getPizzas, updatePizza } from '@/entities/pizza/api/pizza-api';
import type { PizzaListParams } from '@/entities/pizza/model/types';
import { PizzasSection } from '@/pages/pizzas/ui/pizzas-section';
import type { PagedData } from '@/shared/api';

vi.mock('@/entities/pizza/api/pizza-api', () => ({
  getPizzas: vi.fn(),
  createPizza: vi.fn(),
  updatePizza: vi.fn(),
  deletePizza: vi.fn(),
}));

beforeEach(() => {
  vi.mocked(getPizzas).mockReset();
});

const lastRequest = (): PizzaListParams | undefined => vi.mocked(getPizzas).mock.lastCall?.[0];

const findRow = (name: RegExp): Promise<HTMLElement> => screen.findByRole('row', { name });

const getAddButton = (): HTMLElement => screen.getByRole('button', { name: 'Додати піцу' });

const chooseAction = async (name: string, action: string): Promise<void> => {
  await userEvent.click(await screen.findByRole('button', { name: `Дії з піцою «${name}»` }));
  await userEvent.click(await screen.findByRole('menuitem', { name: action }));
};

const expectDialogClosed = (role: 'dialog' | 'alertdialog'): Promise<void> =>
  waitFor(() => expect(screen.queryByRole(role)).not.toBeInTheDocument());

test('shows the loading, then the list with its range', async () => {
  vi.mocked(getPizzas).mockResolvedValue(createPagedPizzas([pepperoni, diablo]));
  renderWithProviders(<PizzasSection />);

  expect(screen.getByRole('status', { name: 'Завантаження' })).toBeInTheDocument();
  expect(await findRow(/Пепероні/)).toBeInTheDocument();
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
  expect(screen.getByText(/1–2 з 2/)).toBeInTheDocument();
});

test('offers to load the list again after a failure', async () => {
  vi.mocked(getPizzas)
    .mockRejectedValueOnce(new Error('offline'))
    .mockResolvedValue(createPagedPizzas([pepperoni]));
  renderWithProviders(<PizzasSection />);

  expect(await screen.findByRole('heading', { name: 'Не вдалося завантажити піци' })).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'Спробувати ще раз' }));

  expect(await findRow(/Пепероні/)).toBeInTheDocument();
});

test('offers to add the first pizza to an empty menu', async () => {
  vi.mocked(getPizzas).mockResolvedValue(createPagedPizzas([]));
  renderWithProviders(<PizzasSection />);

  expect(await screen.findByRole('heading', { name: 'Піц ще немає' })).toBeInTheDocument();
  expect(screen.queryByRole('search')).not.toBeInTheDocument();
  await userEvent.click(getAddButton());

  expect(await screen.findByRole('dialog', { name: 'Нова піца' })).toBeInTheDocument();
});

test('opens the next page with the same filters and dims the list until it is loaded', async () => {
  let showNextPage: (nextPage: PagedData<Pizza>) => void = () => {};
  const nextPage = new Promise<PagedData<Pizza>>((resolve) => {
    showNextPage = resolve;
  });
  vi.mocked(getPizzas)
    .mockResolvedValueOnce(createPagedPizzas([pepperoni], 1, 9))
    .mockReturnValueOnce(nextPage);
  renderWithProviders(<PizzasSection />, '/pizzas?search=а&priceMin=100&priceMax=300&sort=likes-desc');

  await userEvent.click(await screen.findByRole('link', { name: 'Наступна сторінка' }));

  expect(lastRequest()).toEqual({
    searchQuery: 'а',
    priceMin: '100',
    priceMax: '300',
    favoritesCount: 'DESC',
    page: 2,
    pageSize: 8,
  });
  expect(screen.getByRole('table')).toHaveAttribute('aria-busy', 'true');
  showNextPage(createPagedPizzas([diablo], 2, 9));
  expect(await findRow(/Діабло/)).toBeInTheDocument();
  expect(screen.getByRole('table')).toHaveAttribute('aria-busy', 'false');
});

test('opens the last page instead of a missing one', async () => {
  vi.mocked(getPizzas).mockImplementation(({ page }) =>
    Promise.resolve(createPagedPizzas(page === 2 ? [diablo] : [], page, 9)),
  );
  renderWithProviders(<PizzasSection />, '/pizzas?page=99');

  expect(await findRow(/Діабло/)).toBeInTheDocument();
  expect(screen.getByRole('link', { current: 'page' })).toHaveTextContent('2');
});

test('searches from the first page and shows all pizzas again after a reset', async () => {
  vi.mocked(getPizzas).mockImplementation(({ searchQuery, page }) =>
    Promise.resolve(searchQuery ? createPagedPizzas([]) : createPagedPizzas([pepperoni], page, 9)),
  );
  renderWithProviders(<PizzasSection />, '/pizzas?page=2');
  await findRow(/Пепероні/);

  await userEvent.type(screen.getByRole('searchbox', { name: 'Пошук' }), 'суші');
  const heading = await screen.findByRole('heading', { name: 'Нічого не знайдено' });
  expect(lastRequest()).toEqual({ searchQuery: 'суші', page: 1, pageSize: 8 });

  await userEvent.click(within(heading.closest('section') as HTMLElement).getByRole('button', { name: 'Скинути' }));

  expect(await findRow(/Пепероні/)).toBeInTheDocument();
  expect(screen.getByRole('searchbox', { name: 'Пошук' })).toHaveValue('');
  expect(getAddButton()).toHaveFocus();
});

test('shows a new pizza on the first page without filters', async () => {
  vi.mocked(createPizza).mockResolvedValue(diablo);
  vi.mocked(getPizzas).mockImplementation(({ page }) =>
    Promise.resolve(createPagedPizzas(page === 1 ? [diablo] : [pepperoni], page, 9)),
  );
  renderWithProviders(<PizzasSection />, '/pizzas?page=2&sort=price-asc');
  await findRow(/Пепероні/);

  await userEvent.click(getAddButton());
  await userEvent.type(await screen.findByLabelText('Назва українською'), 'Діабло');
  await userEvent.type(screen.getByLabelText('Назва англійською'), 'Diablo');
  await userEvent.type(screen.getByLabelText('Калорії, ккал'), '1010');
  await userEvent.type(screen.getByLabelText('Ціна, ₴'), '239');
  await userEvent.click(screen.getByRole('button', { name: 'Прибрати інгредієнт 1' }));
  await userEvent.click(screen.getByRole('button', { name: 'Створити' }));

  expect(await findRow(/Діабло/)).toBeInTheDocument();
  await expectDialogClosed('dialog');
  expect(lastRequest()).toEqual({ page: 1, pageSize: 8 });
  await waitFor(() => expect(getAddButton()).toHaveFocus());
});

test('stays on the page after an edit and returns the focus to the row', async () => {
  vi.mocked(updatePizza).mockResolvedValue(pepperoni);
  vi.mocked(getPizzas).mockResolvedValue(createPagedPizzas([pepperoni], 2, 9));
  renderWithProviders(<PizzasSection />, '/pizzas?page=2');

  await chooseAction('Пепероні', 'Редагувати');
  await userEvent.type(await screen.findByLabelText('Ціна, ₴'), '0{Enter}');
  await expectDialogClosed('dialog');

  expect(lastRequest()).toEqual({ page: 2, pageSize: 8 });
  await waitFor(() => expect(screen.getByRole('button', { name: 'Дії з піцою «Пепероні»' })).toHaveFocus());
});

test('opens the previous page after the last row of the last page is deleted', async () => {
  let isDeleted = false;
  vi.mocked(deletePizza).mockImplementation(async () => {
    isDeleted = true;
  });
  vi.mocked(getPizzas).mockImplementation(({ page }) => {
    const lastPageContent = isDeleted ? [] : [diablo];

    return Promise.resolve(createPagedPizzas(page === 1 ? [pepperoni] : lastPageContent, page, isDeleted ? 8 : 9));
  });
  renderWithProviders(<PizzasSection />, '/pizzas?page=2');

  await chooseAction('Діабло', 'Видалити');
  await userEvent.click(await screen.findByRole('button', { name: 'Видалити' }));

  await expectDialogClosed('alertdialog');
  expect(await findRow(/Пепероні/)).toBeInTheDocument();
  expect(screen.queryByText('Діабло')).not.toBeInTheDocument();
});
