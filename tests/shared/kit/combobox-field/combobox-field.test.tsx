import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '@tests/providers';
import { type JSX, useState } from 'react';

import { ComboboxField } from '@/shared/kit';

interface City {
  id: number;
  name: string;
}

const kyiv: City = { id: 1, name: 'Kyiv' };
const lviv: City = { id: 2, name: 'Lviv' };

const onSelect = vi.fn();

interface HarnessProps {
  onSearch?: (search: string) => void;
}

function Harness({ onSearch }: HarnessProps): JSX.Element {
  const [city, setCity] = useState<City | null>(null);

  const selectCity = (selectedCity: City | null): void => {
    setCity(selectedCity);
    onSelect(selectedCity);
  };

  return (
    <ComboboxField<City>
      label="City"
      placeholder="Name"
      emptyText="No such city"
      value={city}
      items={[kyiv, lviv]}
      isDisabled={false}
      error="Choose a city"
      getItemLabel={({ name }) => name}
      onSearch={onSearch}
      onSelect={selectCity}
    />
  );
}

beforeEach(() => onSelect.mockClear());

test('filters the options, selects one and clears it', async () => {
  renderWithProviders(<Harness />);
  const field = screen.getByRole('combobox', { name: 'City' });
  expect(field).toHaveAccessibleDescription('Choose a city');

  await userEvent.type(field, 'lv');
  expect(await screen.findAllByRole('option')).toHaveLength(1);
  await userEvent.click(screen.getByRole('option', { name: 'Lviv' }));
  expect(onSelect).toHaveBeenLastCalledWith(lviv);
  expect(field).toHaveValue('Lviv');

  await userEvent.click(screen.getByRole('button', { name: 'Очистити поле «City»' }));
  expect(onSelect).toHaveBeenLastCalledWith(null);
  expect(field).toHaveValue('');
});

test('says that nothing matches', async () => {
  renderWithProviders(<Harness />);

  await userEvent.type(screen.getByRole('combobox'), 'odesa');

  expect(await screen.findByText('No such city')).toBeInTheDocument();
});

test('leaves the search to the parent and forgets it after a choice', async () => {
  const onSearch = vi.fn();
  renderWithProviders(<Harness onSearch={onSearch} />);

  await userEvent.type(screen.getByRole('combobox'), 'zz');
  expect(onSearch).toHaveBeenLastCalledWith('zz');
  await userEvent.click(await screen.findByRole('option', { name: 'Kyiv' }));

  await waitFor(() => expect(onSearch).toHaveBeenLastCalledWith(''));
});

test('chooses with Enter and never submits the form around it', async () => {
  const onSubmit = vi.fn((event: SubmitEvent) => event.preventDefault());
  renderWithProviders(
    <form onSubmit={({ nativeEvent }) => onSubmit(nativeEvent as SubmitEvent)}>
      <Harness />
      <button type="submit">Save</button>
    </form>,
  );
  const field = screen.getByRole('combobox', { name: 'City' });

  await userEvent.type(field, 'lv');
  await screen.findByRole('option', { name: 'Lviv' });
  await userEvent.keyboard('{Enter}');
  expect(onSubmit).not.toHaveBeenCalled();
  expect(onSelect).not.toHaveBeenCalled();

  await userEvent.clear(field);
  await userEvent.type(field, 'lv');
  await screen.findByRole('option', { name: 'Lviv' });
  await userEvent.keyboard('{ArrowDown}{Enter}');
  expect(onSelect).toHaveBeenLastCalledWith(lviv);
  expect(onSubmit).not.toHaveBeenCalled();
});

test('does not search for the chosen item when an unfinished text is left', async () => {
  const onSearch = vi.fn();
  renderWithProviders(<Harness onSearch={onSearch} />);
  const field = screen.getByRole('combobox');
  await userEvent.click(field);
  await userEvent.click(await screen.findByRole('option', { name: 'Kyiv' }));

  await userEvent.type(field, 'zz');
  expect(onSearch).toHaveBeenLastCalledWith('Kyivzz');
  await userEvent.click(document.body);

  await waitFor(() => expect(field).toHaveValue('Kyiv'));
  expect(onSearch).toHaveBeenLastCalledWith('');
});
