import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { bacon, olives } from '@tests/extra-ingredient/fixtures';
import { createResponseError, renderWithProviders } from '@tests/providers';

import type { ExtraIngredient } from '@/entities/extra-ingredient';
import {
  createExtraIngredient,
  deleteExtraIngredient,
  getExtraIngredients,
  updateExtraIngredient,
} from '@/entities/extra-ingredient/api/extra-ingredient-api';
import { ExtraIngredientsSection } from '@/pages/extras/ui/extra-ingredients-section';

vi.mock('@/entities/extra-ingredient/api/extra-ingredient-api', () => ({
  getExtraIngredients: vi.fn(),
  createExtraIngredient: vi.fn(),
  updateExtraIngredient: vi.fn(),
  deleteExtraIngredient: vi.fn(),
}));

const findMenuButton = (name: string): Promise<HTMLElement> =>
  screen.findByRole('button', { name: `Дії з добавкою «${name}»` });

const chooseAction = async (name: string, action: string): Promise<void> => {
  await userEvent.click(await findMenuButton(name));
  await userEvent.click(await screen.findByRole('menuitem', { name: action }));
};

const loadListOnce = (extraIngredients: ExtraIngredient[]): void =>
  void vi
    .mocked(getExtraIngredients)
    .mockResolvedValueOnce(extraIngredients)
    .mockReturnValue(new Promise(() => {}));

const getAddButton = (): HTMLElement => screen.getByRole('button', { name: 'Додати добавку' });

test('shows the loading, then the list with its size', async () => {
  vi.mocked(getExtraIngredients).mockResolvedValue([bacon, olives]);
  renderWithProviders(<ExtraIngredientsSection />);

  expect(screen.getByRole('status', { name: 'Завантаження' })).toBeInTheDocument();
  expect(await screen.findByText('2 добавки')).toBeInTheDocument();
  expect(screen.getByText('Бекон')).toBeInTheDocument();
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
});

test('offers to load the list again after a failure', async () => {
  vi.mocked(getExtraIngredients).mockRejectedValueOnce(new Error('offline')).mockResolvedValue([bacon]);
  renderWithProviders(<ExtraIngredientsSection />);

  expect(await screen.findByRole('heading', { name: 'Не вдалося завантажити добавки' })).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'Спробувати ще раз' }));

  expect(await screen.findByText('Бекон')).toBeInTheDocument();
});

test('adds the first extra from the empty list', async () => {
  loadListOnce([]);
  vi.mocked(createExtraIngredient).mockResolvedValue(bacon);
  renderWithProviders(<ExtraIngredientsSection />);
  expect(await screen.findByRole('heading', { name: 'Добавок ще немає' })).toBeInTheDocument();

  await userEvent.click(getAddButton());
  await userEvent.type(await screen.findByLabelText('Назва українською'), 'Бекон');
  await userEvent.type(screen.getByLabelText('Назва англійською'), 'Bacon');
  await userEvent.type(screen.getByLabelText('Калорії, ккал'), '160');
  await userEvent.type(screen.getByLabelText('Ціна, ₴'), '45{Enter}');

  expect(await screen.findByText('1 добавка')).toBeInTheDocument();
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  await waitFor(() => expect(getAddButton()).toHaveFocus());
});

test('starts every edit from the saved values and returns the focus to the row', async () => {
  vi.mocked(getExtraIngredients).mockResolvedValue([bacon, olives]);
  renderWithProviders(<ExtraIngredientsSection />);

  await chooseAction('Бекон', 'Редагувати');
  await userEvent.type(await screen.findByLabelText('Назва українською'), ' новий');
  await userEvent.click(screen.getByRole('button', { name: 'Скасувати' }));
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  const menuButton = await findMenuButton('Бекон');
  await waitFor(() => expect(menuButton).toHaveFocus());

  await chooseAction('Бекон', 'Редагувати');
  expect(await screen.findByLabelText('Назва українською')).toHaveValue('Бекон');
});

test('removes a deleted extra and moves the focus to the add button', async () => {
  vi.mocked(getExtraIngredients).mockResolvedValueOnce([bacon, olives]).mockResolvedValue([olives]);
  vi.mocked(deleteExtraIngredient).mockResolvedValue();
  renderWithProviders(<ExtraIngredientsSection />);

  await chooseAction('Бекон', 'Видалити');
  await userEvent.click(await screen.findByRole('button', { name: 'Видалити' }));

  await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
  expect(screen.queryByText('Бекон')).not.toBeInTheDocument();
  expect(screen.getByText('Оливки')).toBeInTheDocument();
  await waitFor(() => expect(getAddButton()).toHaveFocus());
});

test('removes a deleted extra without waiting for the list to load again', async () => {
  loadListOnce([bacon, olives]);
  vi.mocked(deleteExtraIngredient).mockResolvedValue();
  renderWithProviders(<ExtraIngredientsSection />);

  await chooseAction('Бекон', 'Видалити');
  await userEvent.click(await screen.findByRole('button', { name: 'Видалити' }));

  await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
  expect(screen.queryByText('Бекон')).not.toBeInTheDocument();
  expect(screen.getByText('1 добавка')).toBeInTheDocument();
});

test('removes an extra that someone else has deleted without waiting for the list', async () => {
  loadListOnce([bacon, olives]);
  vi.mocked(updateExtraIngredient).mockRejectedValue(createResponseError(404, 'Ingredient not found'));
  renderWithProviders(<ExtraIngredientsSection />);

  await chooseAction('Бекон', 'Редагувати');
  await userEvent.type(await screen.findByLabelText('Ціна, ₴'), '0{Enter}');

  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  expect(screen.queryByText('Бекон')).not.toBeInTheDocument();
});

test('shows a changed extra in its place without waiting for the list to load again', async () => {
  loadListOnce([bacon, olives]);
  vi.mocked(updateExtraIngredient).mockResolvedValue({ ...bacon, price: 450 });
  renderWithProviders(<ExtraIngredientsSection />);

  await chooseAction('Бекон', 'Редагувати');
  await userEvent.type(await screen.findByLabelText('Ціна, ₴'), '0{Enter}');

  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  const rows = screen.getAllByRole('row').slice(1);
  expect(rows[0]).toHaveTextContent('+450 ₴');
  expect(rows[1]).toHaveTextContent('Оливки');
});
