import { render, screen } from '@testing-library/react';
import { Leaf } from 'lucide-react';

import { ListMessage } from '@/shared/kit';

test('shows the title, the text and the action', () => {
  render(
    <ListMessage
      Icon={Leaf}
      title="Empty"
      text="Add one"
    >
      <button>Add</button>
    </ListMessage>,
  );

  expect(screen.getByRole('heading', { name: 'Empty' })).toBeInTheDocument();
  expect(screen.getByText('Add one')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Add' })).toBeInTheDocument();
});
