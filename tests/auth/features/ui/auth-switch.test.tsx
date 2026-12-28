import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';

import { AuthSwitch } from '@/features/auth/ui/auth-switch';

test('asks the question and links to the other form', () => {
  render(
    <MemoryRouter>
      <AuthSwitch
        question="Question?"
        linkLabel="Answer"
        to="/other"
      />
    </MemoryRouter>,
  );

  expect(screen.getByText('Question?')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Answer' })).toHaveAttribute('href', '/other');
});
