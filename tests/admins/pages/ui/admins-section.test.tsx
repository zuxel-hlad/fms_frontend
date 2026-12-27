import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createPagedAdmins, olena } from '@tests/admin/fixtures';
import { renderWithProviders } from '@tests/providers';
import { admin } from '@tests/session';

import type { Admin } from '@/entities/admin';
import { getAdmins } from '@/entities/admin/api/admin-api';
import { AdminsSection } from '@/pages/admins/ui/admins-section';
import type { PagedData } from '@/shared/api';

vi.mock('@/entities/admin/api/admin-api', () => ({ getAdmins: vi.fn() }));

vi.mock('@/entities/user/api/user-api', () => ({ getAuthUser: vi.fn(() => Promise.resolve(admin)) }));

beforeEach(() => {
  vi.mocked(getAdmins).mockReset();
});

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
