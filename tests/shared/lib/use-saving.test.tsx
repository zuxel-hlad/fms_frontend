import { useMutation } from '@tanstack/react-query';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '@tests/providers';
import type { JSX } from 'react';

import { useSaving } from '@/shared/lib/use-saving';

interface HarnessProps {
  request: Promise<void>;
}

function Harness({ request }: HarnessProps): JSX.Element {
  const { mutate } = useMutation<void>({ mutationKey: ['saveCity'], mutationFn: () => request });
  const { isSaving: isCitySaving } = useSaving('saveCity');
  const { isSaving: isStreetSaving } = useSaving('saveStreet');

  return (
    <button onClick={() => mutate()}>
      {String(isCitySaving)} {String(isStreetSaving)}
    </button>
  );
}

test('tells that only the mutation with the given key is running', async () => {
  let finishSaving: () => void = () => {};
  const request = new Promise<void>((resolve) => {
    finishSaving = resolve;
  });
  renderWithProviders(<Harness request={request} />);
  expect(screen.getByRole('button')).toHaveTextContent('false false');

  await userEvent.click(screen.getByRole('button'));
  expect(await screen.findByRole('button', { name: 'true false' })).toBeInTheDocument();

  finishSaving();
  expect(await screen.findByRole('button', { name: 'false false' })).toBeInTheDocument();
});
