import { render } from '@testing-library/react';

import { SkeletonBar } from '@/shared/kit';

test('takes its size from the class', () => {
  const { container } = render(<SkeletonBar className="w-36" />);

  expect(container.firstChild).toHaveClass('w-36', 'bg-skeleton');
});
