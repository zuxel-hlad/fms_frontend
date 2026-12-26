import { render, screen } from '@testing-library/react';

import { FooterContacts } from '@/widgets/footer/ui/footer-contacts';

test('shows the phone number', () => {
  render(<FooterContacts />);

  expect(screen.getByText('+38 050 648 26 43')).toBeInTheDocument();
});
