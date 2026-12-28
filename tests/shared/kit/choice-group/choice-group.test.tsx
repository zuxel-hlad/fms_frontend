import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { ChoiceGroup } from '@/shared/kit';

const choices = [
  { value: 'thin', label: 'Thin' },
  { value: 'thick', label: 'Thick' },
];

test('allows one radio choice in the named group', async () => {
  render(
    <ChoiceGroup
      type="radio"
      name="crust"
      label="Crust"
      choices={choices}
    />,
  );

  await userEvent.click(screen.getByRole('radio', { name: 'Thin' }));
  await userEvent.click(screen.getByRole('radio', { name: 'Thick' }));

  expect(screen.getByRole('group', { name: 'Crust' })).toBeInTheDocument();
  expect(screen.getByRole('radio', { name: 'Thin' })).not.toBeChecked();
  expect(screen.getByRole('radio', { name: 'Thick' })).toBeChecked();
});

test('locks every choice', () => {
  render(
    <ChoiceGroup
      disabled
      type="checkbox"
      label="Extras"
      choices={choices}
    />,
  );

  screen.getAllByRole('checkbox').forEach((choice) => expect(choice).toBeDisabled());
});
