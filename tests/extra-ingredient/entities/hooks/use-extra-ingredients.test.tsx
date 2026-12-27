import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { bacon } from '@tests/extra-ingredient/fixtures';
import { renderWithProviders } from '@tests/providers';
import type { JSX } from 'react';

import { useExtraIngredients } from '@/entities/extra-ingredient';
import { getExtraIngredients } from '@/entities/extra-ingredient/api/extra-ingredient-api';

vi.mock('@/entities/extra-ingredient/api/extra-ingredient-api', () => ({ getExtraIngredients: vi.fn() }));

function Harness(): JSX.Element {
  const { extraIngredients, isExtraIngredientsFailed, reloadExtraIngredients } = useExtraIngredients();

  return (
    <>
      <output>{extraIngredients?.map(({ nameEn }) => nameEn).join()}</output>
      {isExtraIngredientsFailed && <p>failed</p>}
      <button onClick={reloadExtraIngredients}>reload</button>
    </>
  );
}

const reload = (): Promise<void> => userEvent.click(screen.getByRole('button', { name: 'reload' }));

test('fails without a list, recovers, and keeps the list when a later request fails', async () => {
  vi.mocked(getExtraIngredients).mockRejectedValueOnce(new Error('offline'));
  renderWithProviders(<Harness />);
  expect(await screen.findByText('failed')).toBeInTheDocument();

  vi.mocked(getExtraIngredients).mockResolvedValueOnce([bacon]);
  await reload();
  expect(await screen.findByText('Bacon')).toBeInTheDocument();
  expect(screen.queryByText('failed')).not.toBeInTheDocument();

  vi.mocked(getExtraIngredients).mockRejectedValueOnce(new Error('offline'));
  await reload();
  expect(screen.getByText('Bacon')).toBeInTheDocument();
  expect(screen.queryByText('failed')).not.toBeInTheDocument();
});
