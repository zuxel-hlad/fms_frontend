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

test('shows the header above the title', () => {
  render(
    <AuthCard
      title="Title"
      subtitle="Subtitle"
      header={<p>Header</p>}
    >
      content
    </AuthCard>,
  );

  expect(screen.getByText('Header').compareDocumentPosition(screen.getByRole('heading'))).toBe(
    Node.DOCUMENT_POSITION_FOLLOWING,
  );
});
