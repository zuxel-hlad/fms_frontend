import { act, render, screen } from '@testing-library/react';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';

import { TransitionLayout } from '@/app/layouts/transition-layout';

test('shows the page of the current route after navigating there and back', async () => {
  const router = createMemoryRouter([
    {
      Component: TransitionLayout,
      children: [
        { path: '/', element: <h1>Перша</h1> },
        { path: '/second', element: <h1>Друга</h1> },
      ],
    },
  ]);
  render(<RouterProvider router={router} />);

  await act(() => router.navigate('/second'));
  expect(screen.getByRole('heading', { name: 'Друга' })).toBeInTheDocument();

  await act(() => router.navigate(-1));
  expect(screen.getByRole('heading', { name: 'Перша' })).toBeInTheDocument();
});
