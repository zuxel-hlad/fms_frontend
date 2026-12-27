import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createPagedAdmins, olena } from '@tests/admin/fixtures';
import { renderWithProviders } from '@tests/providers';
import { admin, tokens } from '@tests/session';

import type { Admin } from '@/entities/admin';
import { deleteAdmin, getAdmins } from '@/entities/admin/api/admin-api';
import type { AdminListParams } from '@/entities/admin/model/types';
import { registerAdmin } from '@/entities/auth/api/auth-api';
import { updatePersonalData } from '@/entities/user/api/user-api';
import { AdminsSection } from '@/pages/admins/ui/admins-section';
import type { PagedData } from '@/shared/api';

vi.mock('@/entities/admin/api/admin-api', () => ({ getAdmins: vi.fn(), deleteAdmin: vi.fn() }));

vi.mock('@/entities/auth/api/auth-api', () => ({ registerAdmin: vi.fn() }));

vi.mock('@/entities/user/api/user-api', () => ({
  getAuthUser: vi.fn(() => Promise.resolve(admin)),
  updatePersonalData: vi.fn(),
}));

beforeEach(() => {
  vi.mocked(getAdmins).mockReset();
});

const lastRequest = (): AdminListParams | undefined => vi.mocked(getAdmins).mock.lastCall?.[0];

const findRow = (name: RegExp): Promise<HTMLElement> => screen.findByRole('row', { name });

test('shows the loading, then the list with a mark on the own account', async () => {
  vi.mocked(getAdmins).mockResolvedValue(createPagedAdmins([olena, admin]));
  renderWithProviders(<AdminsSection />);

  expect(screen.getByRole('status', { name: 'Завантаження' })).toBeInTheDocument();
  expect(within(await findRow(/Марія Савчук/)).getByText('Це ви')).toBeInTheDocument();
  expect(within(await findRow(/Олена Коваль/)).queryByText('Це ви')).not.toBeInTheDocument();
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
  expect(screen.getByText(/1–2 з 2/)).toBeInTheDocument();
});

test('offers to load the list again after a failure', async () => {
  vi.mocked(getAdmins)
    .mockRejectedValueOnce(new Error('offline'))
    .mockResolvedValue(createPagedAdmins([olena]));
  renderWithProviders(<AdminsSection />);

  expect(await screen.findByRole('heading', { name: 'Не вдалося завантажити адміністраторів' })).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'Спробувати ще раз' }));

  expect(await findRow(/Олена Коваль/)).toBeInTheDocument();
});

test('opens the next page and dims the list until it is loaded', async () => {
  let showNextPage: (nextPage: PagedData<Admin>) => void = () => {};
  const nextPage = new Promise<PagedData<Admin>>((resolve) => {
    showNextPage = resolve;
  });
  vi.mocked(getAdmins)
    .mockResolvedValueOnce(createPagedAdmins([olena], 1, 9))
    .mockReturnValueOnce(nextPage);
  renderWithProviders(<AdminsSection />);

  await userEvent.click(await screen.findByRole('link', { name: 'Наступна сторінка' }));

  expect(getAdmins).toHaveBeenLastCalledWith({ page: 2, pageSize: 8 });
  expect(screen.getByRole('table')).toHaveAttribute('aria-busy', 'true');
  showNextPage(createPagedAdmins([admin], 2, 9));
  expect(await findRow(/Марія Савчук/)).toBeInTheDocument();
  expect(screen.getByRole('table')).toHaveAttribute('aria-busy', 'false');
  expect(screen.getByRole('link', { name: 'Наступна сторінка' })).toHaveFocus();
});

test('opens the last page instead of a missing one', async () => {
  vi.mocked(getAdmins).mockImplementation(({ page }) =>
    Promise.resolve(createPagedAdmins(page === 2 ? [admin] : [], page, 9)),
  );
  renderWithProviders(<AdminsSection />, '/admins?page=99');

  expect(await findRow(/Марія Савчук/)).toBeInTheDocument();
  expect(screen.getByRole('link', { current: 'page' })).toHaveTextContent('2');
});

const chooseAction = async (name: string, action: string): Promise<void> => {
  await userEvent.click(await screen.findByRole('button', { name: `Дії з адміністратором «${name}»` }));
  await userEvent.click(await screen.findByRole('menuitem', { name: action }));
};

const getAddButton = (): HTMLElement => screen.getByRole('button', { name: 'Додати адміністратора' });

const expectDialogClosed = (role: 'dialog' | 'alertdialog'): Promise<void> =>
  waitFor(() => expect(screen.queryByRole(role)).not.toBeInTheDocument());

test('shows a new administrator on the first page', async () => {
  vi.mocked(registerAdmin).mockResolvedValue(tokens);
  vi.mocked(getAdmins).mockImplementation(({ page }) =>
    Promise.resolve(createPagedAdmins(page === 1 ? [olena] : [admin], page, 9)),
  );
  renderWithProviders(<AdminsSection />, '/admins?page=2&search=a');
  await findRow(/Марія Савчук/);

  await userEvent.click(getAddButton());
  await userEvent.type(await screen.findByLabelText('Ім’я'), 'Олена');
  await userEvent.type(screen.getByLabelText('Прізвище'), 'Коваль');
  await userEvent.type(screen.getByLabelText('Email'), olena.email);
  await userEvent.type(screen.getByLabelText('Телефон'), olena.phone);
  await userEvent.type(screen.getByLabelText('Пароль'), 'secret-password{Enter}');

  expect(await findRow(/Олена Коваль/)).toBeInTheDocument();
  await expectDialogClosed('dialog');
  expect(lastRequest()).toEqual({ page: 1, pageSize: 8 });
  await waitFor(() => expect(getAddButton()).toHaveFocus());
});

test('stays on the page after an edit and returns the focus to the row', async () => {
  vi.mocked(updatePersonalData).mockResolvedValue(olena);
  vi.mocked(getAdmins)
    .mockResolvedValueOnce(createPagedAdmins([olena], 2, 9))
    .mockResolvedValue(createPagedAdmins([{ ...olena, lastName: 'Мельник' }], 2, 9));
  renderWithProviders(<AdminsSection />, '/admins?page=2');

  await chooseAction('Олена Коваль', 'Редагувати');
  await userEvent.type(await screen.findByLabelText('Прізвище'), 'а{Enter}');
  await expectDialogClosed('dialog');

  expect(await findRow(/Олена Мельник/)).toBeInTheDocument();
  expect(getAdmins).toHaveBeenLastCalledWith({ page: 2, pageSize: 8 });
  await waitFor(() =>
    expect(screen.getByRole('button', { name: 'Дії з адміністратором «Олена Мельник»' })).toHaveFocus(),
  );
});

test('opens the previous page after the last row of the last page is deleted', async () => {
  let isDeleted = false;
  vi.mocked(deleteAdmin).mockImplementation(async () => {
    isDeleted = true;
  });
  vi.mocked(getAdmins).mockImplementation(({ page }) => {
    const lastPageContent = isDeleted ? [] : [olena];

    return Promise.resolve(createPagedAdmins(page === 1 ? [admin] : lastPageContent, page, isDeleted ? 8 : 9));
  });
  renderWithProviders(<AdminsSection />, '/admins?page=2');

  await chooseAction('Олена Коваль', 'Видалити');
  await userEvent.click(await screen.findByRole('button', { name: 'Видалити' }));

  await expectDialogClosed('alertdialog');
  expect(await findRow(/Марія Савчук/)).toBeInTheDocument();
  expect(screen.queryByText('Олена Коваль')).not.toBeInTheDocument();
  await waitFor(() => expect(getAddButton()).toHaveFocus());
});

test('opens the list with the filters from the address', async () => {
  vi.mocked(getAdmins).mockResolvedValue(createPagedAdmins([olena], 2, 9));
  renderWithProviders(<AdminsSection />, '/admins?search=%2B380%2067&orderId=12&userId=abc&page=2');

  await findRow(/Олена Коваль/);

  expect(lastRequest()).toEqual({ search: '+38067', orderId: '12', page: 2, pageSize: 8 });
  expect(screen.getByRole('searchbox', { name: 'Пошук' })).toHaveValue('+380 67');
  expect(screen.getByRole('link', { name: 'Попередня сторінка' }).getAttribute('href')).toContain('orderId=12');
});

test('searches from the first page and shows everyone again after a reset', async () => {
  vi.mocked(getAdmins).mockImplementation(({ search, page }) =>
    Promise.resolve(search ? createPagedAdmins([]) : createPagedAdmins([olena], page, 9)),
  );
  renderWithProviders(<AdminsSection />, '/admins?page=2');
  await findRow(/Олена Коваль/);

  await userEvent.type(screen.getByRole('searchbox', { name: 'Пошук' }), 'Іван');
  const heading = await screen.findByRole('heading', { name: 'Нікого не знайдено' });
  expect(lastRequest()).toEqual({ search: 'Іван', page: 1, pageSize: 8 });
  expect(screen.queryByRole('table')).not.toBeInTheDocument();

  await userEvent.click(within(heading.closest('section') as HTMLElement).getByRole('button', { name: 'Скинути' }));

  expect(await findRow(/Олена Коваль/)).toBeInTheDocument();
  expect(screen.getByRole('searchbox', { name: 'Пошук' })).toHaveValue('');
  expect(getAddButton()).toHaveFocus();
});
