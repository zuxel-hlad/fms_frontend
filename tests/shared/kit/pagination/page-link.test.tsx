import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '@tests/providers';
import type { JSX } from 'react';
import { useLocation } from 'react-router';

import { PageLink } from '@/shared/kit/pagination/page-link';

test('keeps the address and its other parameters', () => {
  renderWithProviders(<PageLink page={3}>3</PageLink>, '/admins?search=anna&page=1');

  expect(screen.getByRole('link', { name: '3' })).toHaveAttribute('href', '/admins?search=anna&page=3');
});

function Address(): JSX.Element {
  const { search } = useLocation();

  return <output>{search}</output>;
}

test.each([
  [false, '?page=3'],
  [true, '?page=2'],
])('when disabled is %s, a click leads to "%s"', async (isDisabled, expected) => {
  renderWithProviders(
    <>
      <PageLink
        page={3}
        label="Next"
        isDisabled={isDisabled}
      >
        3
      </PageLink>
      <Address />
    </>,
    '/admins?page=2',
  );

  await userEvent.click(screen.getByRole('link', { name: 'Next' }));

  expect(screen.getByRole('status')).toHaveTextContent(expected);
});
