import { render, screen } from '@testing-library/react';

import { SectionCard } from '@/shared/kit';

test('shows its content on a card and accepts a layout class', () => {
  render(<SectionCard className="flex">Безпека</SectionCard>);

  expect(screen.getByText('Безпека')).toHaveClass('bg-card', 'flex');
});
