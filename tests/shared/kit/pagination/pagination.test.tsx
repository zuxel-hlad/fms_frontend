import { screen } from '@testing-library/react';
import { renderWithProviders } from '@tests/providers';

import { Pagination } from '@/shared/kit';

const renderPagination = (page: number, totalPages: number, totalElements: number): void =>
  renderWithProviders(
    <Pagination
      page={page}
      pageSize={8}
      totalPages={totalPages}
      totalElements={totalElements}
    />,
  );

test('shows the range, the current page and the neighbours', () => {
  renderPagination(3, 3, 20);

  expect(screen.getByText(/17–20 з 20/)).toBeInTheDocument();
  expect(screen.getByText('3 з 3')).toBeInTheDocument();
  expect(screen.getByRole('link', { current: 'page' })).toHaveTextContent('3');
  expect(screen.getByRole('link', { name: 'Попередня сторінка' })).toHaveAttribute('href', '/?page=2');
  expect(screen.getByRole('link', { name: 'Наступна сторінка' })).toHaveAttribute('aria-disabled', 'true');
});

test('has no navigation for a single page', () => {
  renderPagination(1, 1, 5);

  expect(screen.getByText(/1–5 з 5/)).toBeInTheDocument();
  expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
});
