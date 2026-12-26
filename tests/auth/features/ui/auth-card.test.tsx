import { render, screen } from '@testing-library/react';

import { AuthCard } from '@/features/auth';

test('shows the title, the subtitle and the content', () => {
  render(
    <AuthCard
      title="Title"
      subtitle="Subtitle"
    >
      <button type="button">content</button>
    </AuthCard>,
  );

  expect(screen.getByRole('heading', { level: 1, name: 'Title' })).toBeInTheDocument();
  expect(screen.getByText('Subtitle')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'content' })).toBeInTheDocument();
});
