import { render, screen } from '@testing-library/react';
import { Leaf } from 'lucide-react';

import { ExtraIngredientsMessage } from '@/pages/extras/ui/extra-ingredients-message';

test('shows the title, the text and the action', () => {
  render(
    <ExtraIngredientsMessage
      Icon={Leaf}
      title="Empty"
      text="Add one"
    >
      <button>Add</button>
    </ExtraIngredientsMessage>,
  );

  expect(screen.getByRole('heading', { name: 'Empty' })).toBeInTheDocument();
  expect(screen.getByText('Add one')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Add' })).toBeInTheDocument();
});
