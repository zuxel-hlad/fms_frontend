import { render, screen } from '@testing-library/react';

import { ExtrasPage } from '@/pages/extras';

test('shows an empty section', () => {
  render(<ExtrasPage />);

  expect(screen.getByRole('main')).toBeEmptyDOMElement();
});
